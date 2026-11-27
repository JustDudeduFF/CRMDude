import React from 'react';
import Lottie from 'lottie-react';
import animationData from './assets/frontanimation.json';

export default function Animationlogin() {
  return <Lottie
    animationData={animationData}
    loop
    autoplay
    rendererSettings={{ preserveAspectRatio: 'xMidYMid slice' }}
    style={{ width: '100%', height: '100%' }}
  />;
}
