require("dotenv").config();
const mineflayer = require("mineflayer");
const config = require("./config.json");

let bot;
let jumpTask;
let rotateTask;

function createBot() {
    bot = mineflayer.createBot({
        host: process.env.HOST,
        port: parseInt(process.env.PORT),
        username: process.env.USERNAME,
        version: process.env.VERSION,
        auth: "offline"
    });

    bot.once("spawn", () => {
        console.log("✅ Connected!");

        setTimeout(() => {
            if (process.env.REGISTER_PASSWORD) {
                bot.chat(`/register ${process.env.REGISTER_PASSWORD} ${process.env.REGISTER_PASSWORD}`);
            }
        }, 3000);

        setTimeout(() => {
            if (process.env.LOGIN_PASSWORD) {
                bot.chat(`/login ${process.env.LOGIN_PASSWORD}`);
            }
        }, 6000);

        setTimeout(() => {
            bot.chat(config.warpCommand);
        }, 9000);

        startAntiAFK();
    });

    bot.on("end", () => {
        console.log("❌ Disconnected! Reconnecting...");

        stopAntiAFK();

        setTimeout(() => {
            createBot();
        }, config.reconnectDelay);
    });

    bot.on("kicked", reason => {
        console.log("Kicked:", reason);
    });

    bot.on("error", err => {
        console.log(err);
    });
}

function startAntiAFK() {

    jumpTask = setInterval(() => {
        bot.setControlState("jump", true);

        setTimeout(() => {
            bot.setControlState("jump", false);
        }, 500);
    }, config.jumpInterval);

    rotateTask = setInterval(() => {
        bot.look(
            Math.random() * Math.PI * 2,
            (Math.random() - 0.5),
            true
        );
    }, config.rotateInterval);
}

function stopAntiAFK() {
    clearInterval(jumpTask);
    clearInterval(rotateTask);
}

createBot();