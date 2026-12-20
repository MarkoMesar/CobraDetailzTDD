const mysql = require("mysql2/promise");

const kreirajAplikaciju = require("./server");

const PORT = 3000;

async function pokreniServer() {

    try {

        const konekcija = mysql.createPool({

            host: "127.0.0.1",
            user: "root",
            password: process.env.DB_PASSWORD || "",
            database: "cobradetailz",
            dateStrings: true,
            waitForConnections: true,
            connectionLimit: 5

        });

        await konekcija.query("SELECT 1");

        console.log("Uspesno povezivanje sa MySQL bazom.");

        const app = kreirajAplikaciju(konekcija);

        app.listen(PORT, "127.0.0.1", () => {

            console.log("CobraDetailz server je pokrenut.");

            console.log("Adresa: http://127.0.0.1:3000");

        });

    } catch (greska) {

        console.error("Greska prilikom povezivanja sa bazom.");

        console.error(greska.message);

        process.exitCode = 1;

    }

}

pokreniServer();