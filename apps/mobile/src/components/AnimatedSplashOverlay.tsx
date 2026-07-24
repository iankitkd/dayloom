// import React, { useEffect, useState } from "react";
// import { Animated, Easing, Image } from "react-native";
// import { cssInterop } from "react-native-css-interop";

// // import { ThemedText } from "@/components/themed-text";

// cssInterop(Animated.View, { className: "style" });

// type Props = {
//   visible: boolean;
// };

// export default function AnimatedSplashOverlay({ visible }: Props) {
//   const [scale] = useState(() => new Animated.Value(0.8));
//   const [opacity] = useState(() => new Animated.Value(1));

//   useEffect(() => {
//     if (visible) {
//       Animated.loop(
//         Animated.sequence([
//           Animated.timing(scale, {
//             toValue: 1,
//             duration: 900,
//             easing: Easing.inOut(Easing.ease),
//             useNativeDriver: true,
//           }),
//           Animated.timing(scale, {
//             toValue: 0.9,
//             duration: 900,
//             easing: Easing.inOut(Easing.ease),
//             useNativeDriver: true,
//           }),
//         ]),
//       ).start();
//     } else {
//       Animated.timing(opacity, {
//         toValue: 0,
//         duration: 400,
//         useNativeDriver: true,
//       }).start();
//     }
//   }, [visible, scale, opacity]);

//   if (!visible) return null;

//   return (
//     <Animated.View
//       style={{ opacity }}
//       className="absolute inset-0 z-50 items-center justify-center"
//     >
//       <Animated.View
//         style={{
//           transform: [{ scale }],
//         }}
//       >
//         <Image
//           source={require("@/assets/images/android-icon-foreground.png")}
//           className="h-40 w-40"
//           resizeMode="contain"
//         />
//       </Animated.View>

//       {/* <ThemedText themeColor="text" className="mt-6 text-3xl font-bold">Dayloom</ThemedText> */}
//     </Animated.View>
//   );
// }
