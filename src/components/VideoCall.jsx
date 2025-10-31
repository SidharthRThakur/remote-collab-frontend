import React, { useEffect, useRef, useState } from "react";
import io from "socket.io-client";
import SimplePeer from "simple-peer";

export default function VideoCall({ roomId }) {
  const [stream, setStream] = useState(null);
  const socketRef = useRef();
  const peerRef = useRef();
  const userVideo = useRef();
  const partnerVideo = useRef();

  useEffect(() => {
    // Connect to signaling server
    socketRef.current = io("http://localhost:5000");

    // Get local video/audio stream
    navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .then((currentStream) => {
        setStream(currentStream);
        if (userVideo.current) {
          userVideo.current.srcObject = currentStream;
        }

        // Join room for signaling
        socketRef.current.emit("join-room", roomId);

        // Create initiator peer connection
        peerRef.current = new SimplePeer({
          initiator: true,
          trickle: false,
          stream: currentStream,
        });

        // Send offer signal
        peerRef.current.on("signal", (data) => {
          socketRef.current.emit("offer", data, roomId);
        });

        // Receive remote stream
        peerRef.current.on("stream", (remoteStream) => {
          if (partnerVideo.current) {
            partnerVideo.current.srcObject = remoteStream;
          }
        });
      });

    // Handle incoming offer signal
    socketRef.current.on("offer", (offer, peerId) => {
      if (!peerRef.current) {
        peerRef.current = new SimplePeer({
          initiator: false,
          trickle: false,
          stream: stream,
        });

        peerRef.current.on("signal", (data) => {
          socketRef.current.emit("answer", data, roomId, peerId);
        });

        peerRef.current.on("stream", (remoteStream) => {
          if (partnerVideo.current) {
            partnerVideo.current.srcObject = remoteStream;
          }
        });
      }
      peerRef.current.signal(offer);
    });

    // Handle answer signal
    socketRef.current.on("answer", (answer) => {
      if (peerRef.current) peerRef.current.signal(answer);
    });

    // Handle ICE candidates (optional; simple-peer with trickle: false doesn't need this)
    socketRef.current.on("ice-candidate", (candidate) => {
      if (peerRef.current) {
        peerRef.current.signal(candidate);
      }
    });

    // Cleanup on unmount
    return () => {
      socketRef.current.disconnect();
      if (peerRef.current) peerRef.current.destroy();
    };
  }, [roomId, stream]);

  return (
    <div>
      <h2>Room: {roomId}</h2>
      <video ref={userVideo} autoPlay muted playsInline style={{ width: "300px" }} />
      <video ref={partnerVideo} autoPlay playsInline style={{ width: "300px" }} />
    </div>
  );
}
