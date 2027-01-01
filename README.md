# Taiwan border food rejections, searchable

**https://spectating101.github.io/nocturnal-mirror/**

5,711 notices of goods that failed Taiwan's border inspection, from Taiwan's Food and Drug Administration (TFDA), in English and Chinese. 2,970 of them are no longer on TFDA's own list. Coverage: 2007-08-08 to 2014-11-29 and 2022-01-04 to 2027-01-01. Checked for changes every three hours.

- `data/records.csv`: one row per notice, with product, country, problem, substance and amount, outcome, and whether TFDA still lists it
- `data/history.json`: the same, with the source copies, their hashes and TFDA's archived list totals
- `HISTORY_SHA256SUMS` and `HISTORY_SHA256SUMS.tsr`: checksums and a DigiCert timestamp for those files
- `cases.html`: three earlier case pages

More notices does not mean more risk: the count depends on how much was imported and inspected. English product names are machine translated. The Chinese finding is TFDA's text and is the record to rely on.

Source: Taiwan Food and Drug Administration, Ministry of Health and Welfare, [Open Government Data License, version 1.0](https://data.gov.tw/license). Older copies come from the Internet Archive. This project is independent and not affiliated with TFDA.

Found an error? Report it at https://github.com/Spectating101/nocturnal-mirror/issues
