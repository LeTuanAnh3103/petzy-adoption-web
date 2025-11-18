// frontend/src/hooks/useSocket.js
import { useContext } from 'react';
// Import Context từ file cũ
import { SocketContext } from '../context/SocketContext.jsx'; 

// Định nghĩa và export hook ở file riêng
export const useSocket = () => {
  return useContext(SocketContext);
};