const Pusher = require("pusher");



const pusher = new Pusher({
  appId: "2133172",
  key: "dcc085b8fffb8a2018b5",
  secret: "6763a51bb561f9ecf565",
  cluster: "us2",
  useTLS: true
});

pusher.trigger("mi-canal", "nuevo-mensaje", {
  mensaje: "Hola en tiempo real 🚀"
});

console.log("Evento enviado a Pusher");