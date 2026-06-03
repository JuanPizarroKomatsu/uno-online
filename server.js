const express = require("express");
const app = express();

const http = require("http").createServer(app);
const io = require("socket.io")(http);

app.use(express.static("PUBLIC"));

const PORT =
process.env.PORT || 3000;

const colores = [
    "Rojo",
    "Azul",
    "Verde",
    "Amarillo"
];

let salas = {};

function generarCodigo(){

    const letras =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    return (
        letras[
        Math.floor(
        Math.random()*26
        )] +

        letras[
        Math.floor(
        Math.random()*26
        )] +

        Math.floor(
        100 +
        Math.random()*900
        )
    );

}

function crearMazo(){

    let mazo = [];

    for(let color of colores){

        for(
            let numero = 0;
            numero <= 9;
            numero++
        ){

            mazo.push({
                color,
                numero
            });

        }

    }

    mazo.sort(
        ()=>Math.random()-0.5
    );

    return mazo;

}

function jugadaValida(
    carta,
    cartaCentral
){

    return (

        carta.color ===
        cartaCentral.color ||

        carta.numero ===
        cartaCentral.numero

    );

}

io.on(
"connection",
(socket)=>{

    console.log(
    "Conectado:",
    socket.id
    );

    socket.on(
    "crearSala",
    (nombre)=>{

        const codigo =
        generarCodigo();

        salas[codigo] = {

            codigo:
            codigo,

            jugadores:
            [],

            mazo:
            [],

            cartaCentral:
            null,

            turno:
            0

        };

        salas[
        codigo
        ].jugadores.push({

            id:
            socket.id,

            nombre:
            nombre

        });

        socket.join(
        codigo
        );

        socket.codigoSala =
        codigo;

        socket.emit(
        "salaCreada",
        codigo
        );

        socket.emit(
        "esperandoJugador"
        );

        console.log(
        "Sala creada:",
        codigo
        );

    });

    socket.on(
    "unirseSala",
    (datos)=>{

        const codigo =
        datos.codigo;

        const sala =
        salas[codigo];

        if(!sala){

            socket.emit(
            "errorSala",
            "Sala no existe"
            );

            return;

        }

        if(
            sala.jugadores.length >= 2
        ){

            socket.emit(
            "errorSala",
            "Sala llena"
            );

            return;

        }

        sala.jugadores.push({

            id:
            socket.id,

            nombre:
            datos.nombre

        });

        socket.join(
        codigo
        );

        socket.codigoSala =
        codigo;

        iniciarPartida(
        codigo
        );

    });

    socket.on(
    "robarCarta",
    ()=>{

        const codigo =
        socket.codigoSala;

        const sala =
        salas[codigo];

        if(
            !sala ||
            sala.mazo.length === 0
        ){
            return;
        }

        const carta =
        sala.mazo.pop();

        socket.emit(
        "cartaRobada",
        carta
        );

        io.to(codigo).emit(
        "actualizarContador",
        sala.mazo.length
        );

    });

    socket.on(
    "jugarCarta",
    (datos)=>{

        const codigo =
        socket.codigoSala;

        const sala =
        salas[codigo];

        if(!sala){
            return;
        }

        const carta =
        datos.carta;

        if(
            !jugadaValida(
            carta,
            sala.cartaCentral
            )
        ){

            socket.emit(
            "movimientoInvalido"
            );

            return;

        }

        sala.cartaCentral =
        carta;

        io.to(codigo).emit(
        "actualizarCartaCentral",
        carta
        );

        if(
            datos.cartasRestantes === 0
        ){

            socket.emit(
            "ganaste"
            );

            socket
            .to(codigo)
            .emit(
            "perdiste"
            );

            return;

        }

        sala.turno =
        sala.turno === 0
        ? 1
        : 0;

        const jugadorTurno =
        sala.jugadores[
        sala.turno
        ];

        io.to(
        jugadorTurno.id
        ).emit(
        "tuTurno"
        );

        sala.jugadores
        .forEach(
        jugador=>{

            if(
            jugador.id !==
            jugadorTurno.id
            ){

                io.to(
                jugador.id
                ).emit(
                "esperaTurno"
                );

            }

        });

    });

    socket.on(
    "disconnect",
    ()=>{

        console.log(
        "Desconectado:",
        socket.id
        );

    });

});

function iniciarPartida(
codigo
){

    const sala =
    salas[codigo];

    sala.mazo =
    crearMazo();

    sala.cartaCentral =
    sala.mazo.pop();

    sala.jugadores.forEach(
    (jugador,index)=>{

        const mano =
        sala.mazo.splice(
        0,
        7
        );

        io.to(
        jugador.id
        ).emit(
        "recibirCartas",
        mano
        );

        io.to(
        jugador.id
        ).emit(
        "cartaCentral",
        sala.cartaCentral
        );

    });

    io.to(codigo).emit(
    "actualizarContador",
    sala.mazo.length
    );

    io.to(codigo).emit(
    "iniciarJuego"
    );

    io.to(codigo).emit(
    "partidaIniciada"
    );

    io.to(
    sala.jugadores[0].id
    ).emit(
    "tuTurno"
    );

    io.to(
    sala.jugadores[1].id
    ).emit(
    "esperaTurno"
    );

    console.log(
    "Partida iniciada:",
    codigo
    );

}

http.listen(
PORT,
()=>{

    console.log(
    "Servidor iniciado en puerto "
    + PORT
    );

});