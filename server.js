const express = require("express");
const app = express();

const http = require("http").createServer(app);
const io = require("socket.io")(http);

app.use(express.static("PUBLIC"));

const colores = [
    "Rojo",
    "Azul",
    "Verde",
    "Amarillo"
];

let mazo = [];
let jugadores = [];
let cartaCentral = null;
let turnoActual = 0;

function crearMazo(){

    mazo = [];

    for(let color of colores){

        for(let numero = 0; numero <= 9; numero++){

            mazo.push({
                color,
                numero
            });

        }

    }

    mazo.sort(() => Math.random() - 0.5);

}

function jugadaValida(carta){

    return (
        carta.color === cartaCentral.color ||
        carta.numero === cartaCentral.numero
    );

}

function actualizarContador(){

    io.emit(
        "actualizarContador",
        mazo.length
    );

}

io.on("connection",(socket)=>{

    jugadores.push(socket);

    if(jugadores.length === 2){

        crearMazo();

        cartaCentral = mazo.pop();

        jugadores.forEach((jugador,index)=>{

            const mano = mazo.splice(0,7);

            jugador.emit(
                "recibirCartas",
                mano
            );

            jugador.emit(
                "cartaCentral",
                cartaCentral
            );

            jugador.emit(
                "numeroJugador",
                index + 1
            );

        });

        actualizarContador();

        turnoActual = 0;

        jugadores[0].emit("tuTurno");
        jugadores[1].emit("esperaTurno");

        io.emit("partidaIniciada");

    }

    socket.on(
        "robarCarta",
        ()=>{

            if(mazo.length === 0){
                return;
            }

            const carta =
            mazo.pop();

            socket.emit(
                "cartaRobada",
                carta
            );

            actualizarContador();

            turnoActual =
            turnoActual === 0
            ? 1
            : 0;

            jugadores[
                turnoActual
            ]?.emit(
                "tuTurno"
            );

            jugadores[
                turnoActual === 0
                ? 1
                : 0
            ]?.emit(
                "esperaTurno"
            );

        }
    );

    socket.on(
        "jugarCarta",
        (datos)=>{

            const carta =
            datos.carta;

            const cartasRestantes =
            datos.cartasRestantes;

            if(
                jugadores[
                    turnoActual
                ]?.id !== socket.id
            ){
                return;
            }

            if(
                !jugadaValida(
                    carta
                )
            ){

                socket.emit(
                    "movimientoInvalido"
                );

                return;

            }

            cartaCentral =
            carta;

            io.emit(
                "actualizarCartaCentral",
                cartaCentral
            );

            if(
                cartasRestantes === 0
            ){

                socket.emit(
                    "ganaste"
                );

                socket.broadcast.emit(
                    "perdiste"
                );

                return;

            }

            turnoActual =
            turnoActual === 0
            ? 1
            : 0;

            jugadores[
                turnoActual
            ]?.emit(
                "tuTurno"
            );

            jugadores[
                turnoActual === 0
                ? 1
                : 0
            ]?.emit(
                "esperaTurno"
            );

        }
    );

    socket.on(
        "disconnect",
        ()=>{

            jugadores =
            jugadores.filter(
                j =>
                j.id !== socket.id
            );

        }
    );

});

const PORT =
process.env.PORT || 3000;

http.listen(
PORT,
()=>{

    console.log(
        "Servidor iniciado en puerto " +
        PORT
    );

});