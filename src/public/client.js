const ws = new WebSocket(`ws://${location.host}`);
let myId = null;
let myName = "", myRoom = "", myStatus = "Online";

const nameEl = document.getElementById("name");
const roomEl = document.getElementById("room");
const statusEl = document.getElementById("status");
const msgEl = document.getElementById("msg");
const sendBtn = document.getElementById("send");
const connectBtn = document.getElementById("connect");
const participantsEl = document.getElementById("participants");
const messagesEl = document.getElementById("messages");

connectBtn.onclick = () => {
  myName = nameEl.value.trim();
  myRoom = roomEl.value.trim();
  myStatus = statusEl.value;
  if (!myName || !myRoom) {
    alert("Введите имя и комнату!");
    return;
  }
  ws.send(JSON.stringify({ type: "joinRoom", payload: { name: myName, room: myRoom, status: myStatus } }));
};

sendBtn.onclick = sendMessage;
msgEl.addEventListener("keydown", e => {
  if (e.key === "Enter") sendMessage();
});

function sendMessage() {
  const text = msgEl.value.trim();
  if (!text) return;
  ws.send(JSON.stringify({ type: "roomMessage", payload: { text } }));
  msgEl.value = "";
}

ws.onmessage = (e) => {
  const msg = JSON.parse(e.data);
  switch (msg.type) {
    case "joined":
      myId = msg.payload.you.id;
      renderParticipants(msg.payload.participants);
      addMessage(`Вы вошли в комнату "${msg.payload.room}"`, "system");
      break;
    case "participantsUpdate":
      renderParticipants(msg.payload);
      break;
    case "notification":
      addMessage(msg.payload.message, "system");
      break;
    case "roomMessage":
      addMessage(msg.payload.text, msg.payload.from === myName ? "self" : "other", msg.payload.from);
      break;
    case "joinError":
      addMessage(`Ошибка: ${msg.payload}`, "system");
      break;
  }
};

function renderParticipants(list) {
  participantsEl.innerHTML = list.map(p => {
    const cls = p.status.toLowerCase();
    return `<div class="${cls}">${p.name} (${p.status})</div>`;
  }).join("");
}

function addMessage(text, type, from) {
  const el = document.createElement("div");
  el.className = "msg " + type;
  if (type === "system") el.textContent = text;
  else el.innerHTML = `<strong>${from}:</strong> ${text}`;
  messagesEl.appendChild(el);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}
