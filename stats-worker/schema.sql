-- One row per hacker type. No answers, no identifiers, no timestamps per person.
CREATE TABLE IF NOT EXISTS tally (code TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0);
INSERT OR IGNORE INTO tally (code) VALUES
 ('BLIP'),('BLIH'),('BLSP'),('BLSH'),('BCIP'),('BCIH'),('BCSP'),('BCSH'),
 ('ELIP'),('ELIH'),('ELSP'),('ELSH'),('ECIP'),('ECIH'),('ECSP'),('ECSH');
