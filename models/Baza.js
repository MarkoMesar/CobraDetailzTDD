class Baza {

    constructor(konekcija) {
        this.konekcija = konekcija;
    }


    async izvrsiUpit(sql, parametri = []) {

        const [rezultat] = await this.konekcija.execute(
            sql,
            parametri
        );

        return rezultat;

    }


    async prikaziUsluge() {

        const sql = "SELECT * FROM usluge ORDER BY id";

        return this.izvrsiUpit(sql);

    }


    async dodajRezervaciju(rezervacija) {

        const sql = `
            INSERT INTO rezervacije
            (ime, datum, sat, usluga_id, vosak, ukupna_cena)
            VALUES (?, ?, ?, ?, ?, ?)
        `;

        const parametri = [
            rezervacija.ime,
            rezervacija.datum,
            rezervacija.sat,
            rezervacija.usluga_id,
            rezervacija.vosak,
            rezervacija.ukupna_cena
        ];

        const rezultat = await this.izvrsiUpit(
            sql,
            parametri
        );

        return rezultat.insertId;

    }


    async prikaziRezervacije(datum) {

        const sql = `
            SELECT rezervacije.*, usluge.naziv
            FROM rezervacije
            INNER JOIN usluge
            ON rezervacije.usluga_id = usluge.id
            WHERE rezervacije.datum = ?
            ORDER BY rezervacije.sat
        `;

        return this.izvrsiUpit(sql, [datum]);

    }


    async obrisiRezervaciju(id) {

        const sql = "DELETE FROM rezervacije WHERE id = ?";

        const rezultat = await this.izvrsiUpit(sql, [id]);

        return rezultat.affectedRows;

    }

}

module.exports = Baza;