import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { OAuth2Client } from 'google-auth-library';
import { ConnectGoogleDto } from './dtos/connect-google-dto';

@Injectable()
export class CalendarService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) { }

  /**
   * Refreshes the Google access token if expired.
   */
  async getValidToken(userId: string): Promise<string | null> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.googleAccessToken) return null;

    // Check if token is still valid (with a 5-minute buffer)
    const now = new Date();
    const buffer = 5 * 60 * 1000;
    if (user.googleTokenExpires && new Date(user.googleTokenExpires.getTime() - buffer) > now) {
      return user.googleAccessToken;
    }

    // No refresh token available, cannot refresh
    if (!user.googleRefreshToken) return user.googleAccessToken;

    try {
      const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID') || '';
      const clientSecret = this.configService.get<string>('GOOGLE_CLIENT_SECRET');

      const body: Record<string, string> = {
        client_id: clientId,
        refresh_token: user.googleRefreshToken,
        grant_type: 'refresh_token',
      };
      if (clientSecret) {
        body.client_secret = clientSecret;
      }

      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(body).toString(),
      });

      if (!response.ok) {
        throw new Error(`Google token refresh failed: ${response.statusText}`);
      }

      const data = await response.json();
      const expiresAt = new Date(Date.now() + (data.expires_in || 3600) * 1000);

      await this.prisma.user.update({
        where: { id: userId },
        data: {
          googleAccessToken: data.access_token,
          googleTokenExpires: expiresAt,
        },
      });

      return data.access_token;
    } catch (error) {
      console.error('Failed to refresh Google access token:', error);
      // Fallback to existing token in case of temporary network failure
      return user.googleAccessToken;
    }
  }

  /**
   * Connects Google OAuth credentials to the user's account using serverAuthCode.
   */
  async connectGoogle(userId: string, dto: ConnectGoogleDto) {
    if (!dto.serverAuthCode) {
      throw new BadRequestException('Authorization code (serverAuthCode) is required');
    }

    const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID');
    const clientSecret = this.configService.get<string>('GOOGLE_CLIENT_SECRET');

    let tokens: any;
    try {
      try {
        // Native mobile Google Sign-In SDK uses empty string redirect URI
        const mobileClient = new OAuth2Client(clientId, clientSecret, '');
        const res = await mobileClient.getToken(dto.serverAuthCode);
        tokens = res.tokens;
      } catch (mobileErr: any) {
        // Fallback to web client redirect URI
        const webClient = new OAuth2Client(clientId, clientSecret, 'postmessage');
        const res = await webClient.getToken(dto.serverAuthCode);
        tokens = res.tokens;
      }
    } catch (error: any) {
      console.error('Failed to exchange Google serverAuthCode:', error);
      throw new BadRequestException('Failed to exchange Google authorization code');
    }

    if (!tokens || !tokens.access_token) {
      throw new BadRequestException('Google token exchange did not return an access token');
    }

    const accessToken = tokens.access_token;
    const refreshToken = tokens.refresh_token || undefined;
    const expiresAt = tokens.expiry_date
      ? new Date(tokens.expiry_date)
      : new Date(Date.now() + 3600 * 1000);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        googleAccessToken: accessToken,
        googleRefreshToken: refreshToken,
        googleTokenExpires: expiresAt,
      },
    });

    return { success: true };
  }

  /**
   * Disconnects Google Calendar integration.
   */
  async disconnectGoogle(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        googleAccessToken: null,
        googleRefreshToken: null,
        googleTokenExpires: null,
      },
    });

    // Remove googleEventId from all user's tasks
    // not writing events in google calender right now, so this is not needed
    // await this.prisma.task.updateMany({
    //   where: { userId },
    //   data: { googleEventId: null },
    // });

    return { success: true };
  }

  /**
   * Fetches unified agenda list of tasks and Google calendar events.
   */
  async getAgenda(userId: string, startDateStr: string, endDateStr: string) {
    const startDate = new Date(startDateStr);
    const endDate = new Date(endDateStr);

    // 1. Fetch DayLoom Tasks in date range
    const tasks = await this.prisma.task.findMany({
      where: {
        userId,
        dueDate: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        category: true,
        tags: true,
      },
    });

    const agendaItems: any[] = tasks.map((task) => ({
      id: task.id,
      title: task.title,
      description: task.description || '',
      start: task.dueDate!.toISOString(),
      end: new Date(task.dueDate!.getTime() + 60 * 60 * 1000).toISOString(), // 1 hour duration
      isGoogleEvent: false,
      status: task.status,
      priority: task.priority,
      isCompleted: task.isCompleted,
      category: task.category,
      tags: task.tags,
      googleEventId: task.googleEventId,
    }));

    // 2. Fetch Google Calendar events if token exists
    const token = await this.getValidToken(userId);
    if (token) {
      try {
        const timeMin = startDate.toISOString();
        const timeMax = endDate.toISOString();

        const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(timeMin)}&timeMax=${encodeURIComponent(timeMax)}&singleEvents=true&orderBy=startTime`;
        const response = await fetch(url, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          const calendarData = await response.json();
          const googleEvents = calendarData.items || [];

          googleEvents.forEach((event: any) => {
            // Ignore events that are actually DayLoom tasks sync'd to Google to prevent duplicates
            // not writing events in google calender right now, so this is not needed
            // const isSyncedDayLoomTask = tasks.some((t) => t.googleEventId === event.id);
            // if (isSyncedDayLoomTask) return;

            const isAllDay = !!event.start?.date && !event.start?.dateTime;
            const start = event.start?.dateTime || event.start?.date;
            const end = event.end?.dateTime || event.end?.date;

            agendaItems.push({
              id: event.id,
              title: event.summary || 'Untitled Event',
              description: event.description || '',
              start: start ? new Date(start).toISOString() : new Date().toISOString(),
              end: end ? new Date(end).toISOString() : new Date().toISOString(),
              isGoogleEvent: true,
              isAllDay,
            });
          });
        }
      } catch (error) {
        console.error('Error fetching Google calendar events:', error);
      }
    }

    // Sort agenda items by start time
    return agendaItems.sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
  }

  /**
   * Syncs a created DayLoom task to Google Calendar.
   */
  async createGoogleEvent(userId: string, taskId: string) {
    const token = await this.getValidToken(userId);
    if (!token) return;

    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task || !task.dueDate || task.googleEventId) return;

    try {
      const start = task.dueDate.toISOString();
      const end = new Date(task.dueDate.getTime() + 60 * 60 * 1000).toISOString(); // 1 hr default

      const eventBody = {
        summary: task.title,
        description: task.description || '',
        start: { dateTime: start },
        end: { dateTime: end },
      };

      const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventBody),
      });

      if (response.ok) {
        const event = await response.json();
        await this.prisma.task.update({
          where: { id: taskId },
          data: { googleEventId: event.id },
        });
      }
    } catch (error) {
      console.error('Error creating Google calendar event:', error);
    }
  }

  /**
   * Updates an existing event on Google Calendar.
   */
  async updateGoogleEvent(userId: string, taskId: string) {
    const token = await this.getValidToken(userId);
    if (!token) return;

    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task || !task.dueDate) return;

    // If it doesn't have a Google Event ID yet, create one
    if (!task.googleEventId) {
      await this.createGoogleEvent(userId, taskId);
      return;
    }

    try {
      const start = task.dueDate.toISOString();
      const end = new Date(task.dueDate.getTime() + 60 * 60 * 1000).toISOString();

      const eventBody = {
        summary: task.title,
        description: task.description || '',
        start: { dateTime: start },
        end: { dateTime: end },
      };

      await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${task.googleEventId}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventBody),
      });
    } catch (error) {
      console.error('Error updating Google calendar event:', error);
    }
  }

  /**
   * Deletes a synced event on Google Calendar.
   */
  async deleteGoogleEvent(userId: string, googleEventId: string) {
    const token = await this.getValidToken(userId);
    if (!token) return;

    try {
      await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${googleEventId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (error) {
      console.error('Error deleting Google calendar event:', error);
    }
  }
}
