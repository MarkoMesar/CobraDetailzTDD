CREATE DATABASE IF NOT EXISTS cobradetailz_test
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE cobradetailz_test;

CREATE TABLE IF NOT EXISTS usluge (
    id INT AUTO_INCREMENT PRIMARY KEY,
    naziv VARCHAR(50) NOT NULL,
    cena INT NOT NULL,
    CHECK (cena > 0)
);

CREATE TABLE IF NOT EXISTS rezervacije (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ime VARCHAR(50) NOT NULL,
    datum DATE NOT NULL,
    sat INT NOT NULL,
    usluga_id INT NOT NULL,
    vosak BOOLEAN NOT NULL DEFAULT FALSE,
    ukupna_cena INT NOT NULL,

    FOREIGN KEY (usluga_id)
    REFERENCES usluge(id),

    UNIQUE (datum, sat),

    CHECK (sat BETWEEN 9 AND 16)
);

INSERT IGNORE INTO usluge (id, naziv, cena)
VALUES
(1, 'Pranje automobila', 1200),
(2, 'Poliranje automobila', 3000);