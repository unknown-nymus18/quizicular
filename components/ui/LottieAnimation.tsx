import LottieView, { type AnimationObject } from 'lottie-react-native';
import { useRef } from 'react';
import { Pressable } from 'react-native';

interface Props {
  animationData: AnimationObject;
  width?: number;
  height?: number;
  loop?: boolean;
  playOnClick?: boolean;
}

function LottieAnimation({
  animationData,
  width = 200,
  height = 200,
  loop = true,
  playOnClick = false,
}: Props) {
  const lottieRef = useRef<LottieView>(null);

  function replay() {
    lottieRef.current?.reset();
    lottieRef.current?.play();
  }

  return (
    <Pressable
      disabled={!playOnClick}
      onPress={replay}
      accessible={false}
      style={{ width, height, alignSelf: 'center' }}>
      <LottieView
        ref={lottieRef}
        source={animationData}
        autoPlay
        loop={loop}
        style={{ width, height }}
        webStyle={{ width, height }}
      />
    </Pressable>
  );
}

export default LottieAnimation;
