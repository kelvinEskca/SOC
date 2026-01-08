import express from "express";
import http from "http";
import { Server } from "socket.io";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Join a voice room
  socket.on("join-room", (roomId) => {
    socket.join(roomId);

    // ✅ CONFIRM JOIN TO THE USER
    socket.emit("joined-room", {
      roomId,
      userId: socket.id,
    });

    // Notify others in the room
    socket.to(roomId).emit("user-joined", socket.id);
  });

  // WebRTC signaling
  socket.on("offer", ({ target, offer }) => {
    io.to(target).emit("offer", {
      from: socket.id,
      offer,
    });
  });

  socket.on("answer", ({ target, answer }) => {
    io.to(target).emit("answer", {
      from: socket.id,
      answer,
    });
  });

  socket.on("ice-candidate", ({ target, candidate }) => {
    io.to(target).emit("ice-candidate", {
      from: socket.id,
      candidate,
    });
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
    socket.broadcast.emit("user-left", socket.id);
  });
});

server.listen(3001, () => {
  console.log("✅ Socket.IO server running on http://localhost:3001");
});
