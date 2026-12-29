// Node corta por defecto las peticiones que tardan más de 5 minutos en llegar.
// Un video de 500 MB desde una conexión doméstica puede tardar más, así que se amplía a 1 hora.
const http = require("node:http");
const crear = http.createServer;
http.createServer = (...args) => {
  const servidor = crear(...args);
  servidor.requestTimeout = 60 * 60 * 1000;
  return servidor;
};
