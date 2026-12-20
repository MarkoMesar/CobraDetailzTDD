const MIN_DUZINA_IMENA = 2;
const PRVI_TERMIN = 9;
const POSLEDNJI_TERMIN = 16;

class Rezervacija {

    constructor(ime, sat) {
        this.ime = ime;
        this.sat = sat;
    }

    proveriIme() {

        const ime = this.ime.trim();

        return ime.length >= MIN_DUZINA_IMENA;

    }

    proveriRadnoVreme() {

        return Number.isInteger(this.sat) &&
               this.sat >= PRVI_TERMIN &&
               this.sat <= POSLEDNJI_TERMIN;

    }

    proveriTermin(zauzeti) {

        return this.proveriRadnoVreme() &&
               !zauzeti.includes(this.sat);

    }

}

module.exports = Rezervacija;