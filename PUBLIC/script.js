const socket = io();

const estado =
document.getElementById("estado");

const mano =
document.getElementById("mano");

const cartaCentral =
document.getElementById("carta-central");

const botonRobar =
document.getElementById("robar");

const contador =
document.getElementById("contador");

let cartasJugador = [];
let esMiTurno = false;

function obtenerColorCSS(color){

    if(color === "Rojo") return "red";
    if(color === "Azul") return "blue";
    if(color === "Verde") return "green";
    if(color === "Amarillo") return "gold";

    return "white";

}

function mostrarCartaCentral(carta){

    cartaCentral.innerHTML =
    carta.numero;

    cartaCentral.style.backgroundColor =
    obtenerColorCSS(carta.color);

    cartaCentral.style.color =
    carta.color === "Amarillo"
    ? "black"
    : "white";

}

function mostrarCartas(){

    mano.innerHTML = "";

    cartasJugador.forEach(
    (carta,index)=>{

        const boton =
        document.createElement("button");

        boton.innerHTML =
        carta.numero;

        boton.style.backgroundColor =
        obtenerColorCSS(carta.color);

        boton.style.color =
        carta.color === "Amarillo"
        ? "black"
        : "white";

        boton.addEventListener(
        "click",
        ()=>{

            if(!esMiTurno){

                alert(
                "No es tu turno"
                );

                return;

            }

            const numeroMesa =
            parseInt(
                cartaCentral.innerHTML
            );

            const colorMesa =
            cartaCentral.style.backgroundColor;

            const colorCarta =
            obtenerColorCSS(
                carta.color
            );

            if(
                carta.numero !== numeroMesa &&
                colorCarta !== colorMesa
            ){

                alert(
                "Debes jugar el mismo color o número"
                );

                return;

            }

            cartasJugador.splice(
                index,
                1
            );

            socket.emit(
                "jugarCarta",
                {
                    carta:carta,
                    cartasRestantes:
                    cartasJugador.length
                }
            );

            mostrarCartas();

        });

        mano.appendChild(
            boton
        );

    });

}

botonRobar.addEventListener(
"click",
()=>{

    if(!esMiTurno){

        alert(
        "No es tu turno"
        );

        return;

    }

    socket.emit(
        "robarCarta"
    );

});

socket.on(
"cartaRobada",
(carta)=>{

    cartasJugador.push(
        carta
    );

    mostrarCartas();

});

socket.on(
"actualizarContador",
(cantidad)=>{

    contador.innerHTML =
    "Cartas restantes: " +
    cantidad;

});

socket.on(
"ganaste",
()=>{

    alert(
    "🏆 ¡GANASTE!"
    );

});

socket.on(
"perdiste",
()=>{

    alert(
    "😢 Has perdido"
    );

});

socket.on(
"partidaIniciada",
()=>{

    estado.innerHTML =
    "🎮 Partida iniciada";

});

socket.on(
"tuTurno",
()=>{

    esMiTurno = true;

    estado.innerHTML =
    "🟢 Tu turno";

});

socket.on(
"esperaTurno",
()=>{

    esMiTurno = false;

    estado.innerHTML =
    "🔴 Esperando rival";

});

socket.on(
"movimientoInvalido",
()=>{

    alert(
    "Movimiento inválido"
    );

});

socket.on(
"cartaCentral",
(carta)=>{

    mostrarCartaCentral(
        carta
    );

});

socket.on(
"actualizarCartaCentral",
(carta)=>{

    mostrarCartaCentral(
        carta
    );

});

socket.on(
"recibirCartas",
(cartas)=>{

    cartasJugador =
    cartas;

    mostrarCartas();

});