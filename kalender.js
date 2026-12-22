/* Rennkalender, falls die Datenquelle (Jolpica) die neue Saison noch nicht kennt. Zeiten in UTC, Stand 22.12.2026.
   Wird von der App und von scripts/fetch-data.js benutzt. Sobald Jolpica Rennen liefert, gelten deren Angaben. */
const KALENDER = {
  2027: [
    {"r": 1, "name": "Bahrain Grand Prix", "circuit": "Bahrain International Circuit", "place": "Sakhir", "country": "Bahrain", "date": "2027-03-14", "time": "15:00:00Z"},
    {"r": 2, "name": "Saudi Arabian Grand Prix", "circuit": "Jeddah Corniche Circuit", "place": "Jeddah", "country": "Saudi Arabia", "date": "2027-03-21", "time": "18:00:00Z"},
    {"r": 3, "name": "Australian Grand Prix", "circuit": "Albert Park Grand Prix Circuit", "place": "Melbourne", "country": "Australia", "date": "2027-04-04", "time": "05:00:00Z"},
    {"r": 4, "name": "Japanese Grand Prix", "circuit": "Suzuka Circuit", "place": "Suzuka", "country": "Japan", "date": "2027-04-11", "time": "06:00:00Z"},
    {"r": 5, "name": "Chinese Grand Prix", "circuit": "Shanghai International Circuit", "place": "Shanghai", "country": "China", "date": "2027-04-18", "time": "07:00:00Z"},
    {"r": 6, "name": "Miami Grand Prix", "circuit": "Miami International Autodrome", "place": "Miami", "country": "USA", "date": "2027-05-02", "time": "20:00:00Z"},
    {"r": 7, "name": "Canadian Grand Prix", "circuit": "Circuit Gilles Villeneuve", "place": "Montreal", "country": "Canada", "date": "2027-05-23", "time": "19:00:00Z"},
    {"r": 8, "name": "Monaco Grand Prix", "circuit": "Circuit de Monaco", "place": "Monte-Carlo", "country": "Monaco", "date": "2027-06-06", "time": "13:00:00Z"},
    {"r": 9, "name": "Portuguese Grand Prix", "circuit": "Autódromo Internacional do Algarve", "place": "Portimão", "country": "Portugal", "date": "2027-06-20", "time": "14:00:00Z"},
    {"r": 10, "name": "British Grand Prix", "circuit": "Silverstone Circuit", "place": "Silverstone", "country": "UK", "date": "2027-07-04", "time": "14:00:00Z"},
    {"r": 11, "name": "Austrian Grand Prix", "circuit": "Red Bull Ring", "place": "Spielberg", "country": "Austria", "date": "2027-07-11", "time": "13:00:00Z"},
    {"r": 12, "name": "Belgian Grand Prix", "circuit": "Circuit de Spa-Francorchamps", "place": "Spa", "country": "Belgium", "date": "2027-07-25", "time": "13:00:00Z"},
    {"r": 13, "name": "Hungarian Grand Prix", "circuit": "Hungaroring", "place": "Budapest", "country": "Hungary", "date": "2027-08-01", "time": "13:00:00Z"},
    {"r": 14, "name": "Italian Grand Prix", "circuit": "Autodromo Nazionale di Monza", "place": "Monza", "country": "Italy", "date": "2027-09-05", "time": "13:00:00Z"},
    {"r": 15, "name": "Spanish Grand Prix", "circuit": "Madring", "place": "Madrid", "country": "Spain", "date": "2027-09-12", "time": "13:00:00Z"},
    {"r": 16, "name": "Azerbaijan Grand Prix", "circuit": "Baku City Circuit", "place": "Baku", "country": "Azerbaijan", "date": "2027-09-26", "time": "11:00:00Z"},
    {"r": 17, "name": "Turkish Grand Prix", "circuit": "Istanbul Park", "place": "Istanbul", "country": "Turkey", "date": "2027-10-03", "time": "12:00:00Z"},
    {"r": 18, "name": "Singapore Grand Prix", "circuit": "Marina Bay Street Circuit", "place": "Marina Bay", "country": "Singapore", "date": "2027-10-10", "time": "12:00:00Z"},
    {"r": 19, "name": "United States Grand Prix", "circuit": "Circuit of the Americas", "place": "Austin", "country": "USA", "date": "2027-10-24", "time": "20:00:00Z"},
    {"r": 20, "name": "Mexico City Grand Prix", "circuit": "Autódromo Hermanos Rodríguez", "place": "Mexico City", "country": "Mexico", "date": "2027-10-31", "time": "20:00:00Z"},
    {"r": 21, "name": "Brazilian Grand Prix", "circuit": "Autódromo José Carlos Pace", "place": "São Paulo", "country": "Brazil", "date": "2027-11-07", "time": "17:00:00Z"},
    {"r": 22, "name": "Las Vegas Grand Prix", "circuit": "Las Vegas Strip Street Circuit", "place": "Las Vegas", "country": "USA", "date": "2027-11-21", "time": "04:00:00Z"},
    {"r": 23, "name": "Qatar Grand Prix", "circuit": "Losail International Circuit", "place": "Al Daayen", "country": "Qatar", "date": "2027-12-05", "time": "16:00:00Z"},
    {"r": 24, "name": "Abu Dhabi Grand Prix", "circuit": "Yas Marina Circuit", "place": "Abu Dhabi", "country": "UAE", "date": "2027-12-12", "time": "13:00:00Z"},
  ],
};
if (typeof module !== 'undefined') module.exports = KALENDER;
