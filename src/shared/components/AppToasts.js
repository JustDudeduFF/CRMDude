import React from 'react';
import { Slide, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './AppToasts.css';

export default function AppToasts() {
  return <ToastContainer
    position="top-right"
    autoClose={2000}
    pauseOnHover
    pauseOnFocusLoss={false}
    closeOnClick={false}
    draggable={false}
    transition={Slide}
  />;
}
