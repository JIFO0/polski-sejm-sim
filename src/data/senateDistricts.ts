// Wygenerowane deterministycznie z oficjalnych danych PKW 2023 (sejmsenat2023.pkw.gov.pl).
// Zawiera wszystkie 100 jednomandatowych okręgów wyborczych do Senatu RP.

export interface SenateCandidate2023 {
  name: string;
  party: string;
  votes: number;
  share: number;
}

export interface SenateWinner2023 {
  name: string;
  party: string;
  bloc: string;
  votes: number;
  share: number;
  marginVotes: number;
  marginPp: number;
  runnerUp: string | null;
  runnerUpParty: string | null;
  runnerUpShare: number | null;
}

export interface SenateDistrict {
  id: number;
  name: string;
  counties: string;
  voivodeship: string;
  sejmDistrictId: number;
  hasAbroad: boolean;
  isSplitCity: boolean;
  electorate2023: number;
  validVotes2023: number;
  turnout2023: number;
  /** Wyniki komitetów do Sejmu 2023 w granicach tego okręgu senackiego (%). */
  sejmShares2023: Record<string, number>;
  winner2023: SenateWinner2023;
  candidates2023: SenateCandidate2023[];
}

export const SENATE_MAJORITY = 51;
export const SENATE_TOTAL_SEATS = 100;

export const SENATE_DISTRICTS: SenateDistrict[] = [
  {
    "id": 1,
    "name": "bolesławiecki, lubański, lwówecki (+1)",
    "counties": "bolesławiecki, lubański, lwówecki, zgorzelecki",
    "voivodeship": "dolnośląskie",
    "sejmDistrictId": 1,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 208227,
    "validVotes2023": 140670,
    "turnout2023": 67.6,
    "sejmShares2023": {
      "ko": 32.15,
      "pis": 34.11,
      "td": 11.59,
      "nl": 10.2,
      "konf": 6.54,
      "inne": 5.39
    },
    "winner2023": {
      "name": "Waldemar Włodzimierz Witkowski",
      "party": "nl",
      "bloc": "pakt",
      "votes": 55372,
      "share": 39.36,
      "marginVotes": 9728,
      "marginPp": 6.91,
      "runnerUp": "Rafał Józef Ślusarz",
      "runnerUpParty": "pis",
      "runnerUpShare": 32.45
    },
    "candidates2023": [
      {
        "name": "Waldemar Włodzimierz Witkowski",
        "party": "nl",
        "votes": 55372,
        "share": 39.36
      },
      {
        "name": "Rafał Józef Ślusarz",
        "party": "pis",
        "votes": 45644,
        "share": 32.45
      },
      {
        "name": "Kamil Sebastian Barczyk",
        "party": "bs",
        "votes": 39654,
        "share": 28.19
      }
    ]
  },
  {
    "id": 2,
    "name": "jaworski, karkonoski, kamiennogórski (+2)",
    "counties": "jaworski, karkonoski, kamiennogórski, złotoryjski, Jelenia Góra",
    "voivodeship": "dolnośląskie",
    "sejmDistrictId": 1,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 209160,
    "validVotes2023": 145619,
    "turnout2023": 69.6,
    "sejmShares2023": {
      "ko": 38.57,
      "pis": 31.07,
      "td": 10.57,
      "nl": 10.43,
      "konf": 5.57,
      "inne": 3.79
    },
    "winner2023": {
      "name": "Marcin Edward Zawiła",
      "party": "ko",
      "bloc": "pakt",
      "votes": 61199,
      "share": 42.03,
      "marginVotes": 16677,
      "marginPp": 11.46,
      "runnerUp": "Krzysztof Stanisław Mróz",
      "runnerUpParty": "pis",
      "runnerUpShare": 30.57
    },
    "candidates2023": [
      {
        "name": "Marcin Edward Zawiła",
        "party": "ko",
        "votes": 61199,
        "share": 42.03
      },
      {
        "name": "Krzysztof Stanisław Mróz",
        "party": "pis",
        "votes": 44522,
        "share": 30.57
      },
      {
        "name": "Damian Misztela",
        "party": "niez",
        "votes": 12193,
        "share": 8.37
      },
      {
        "name": "Marek Adam Obrębalski",
        "party": "bs",
        "votes": 11464,
        "share": 7.87
      },
      {
        "name": "Robert Sebastian Pawelczyk",
        "party": "niez",
        "votes": 9170,
        "share": 6.3
      },
      {
        "name": "Patryk Piotr Straus",
        "party": "niez",
        "votes": 7071,
        "share": 4.86
      }
    ]
  },
  {
    "id": 3,
    "name": "głogowski, legnicki, lubiński (+2)",
    "counties": "głogowski, legnicki, lubiński, polkowicki, Legnica",
    "voivodeship": "dolnośląskie",
    "sejmDistrictId": 1,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 299013,
    "validVotes2023": 215047,
    "turnout2023": 71.9,
    "sejmShares2023": {
      "ko": 31.61,
      "pis": 37.78,
      "td": 10.32,
      "nl": 8.42,
      "konf": 6.7,
      "inne": 5.16
    },
    "winner2023": {
      "name": "Małgorzata Helena Sekuła-Szmajdzińska",
      "party": "nl",
      "bloc": "pakt",
      "votes": 82511,
      "share": 38.37,
      "marginVotes": 4445,
      "marginPp": 2.07,
      "runnerUp": "Dorota Czudowska",
      "runnerUpParty": "pis",
      "runnerUpShare": 36.3
    },
    "candidates2023": [
      {
        "name": "Małgorzata Helena Sekuła-Szmajdzińska",
        "party": "nl",
        "votes": 82511,
        "share": 38.37
      },
      {
        "name": "Dorota Czudowska",
        "party": "pis",
        "votes": 78066,
        "share": 36.3
      },
      {
        "name": "Tymoteusz Dominik Myrda",
        "party": "bs",
        "votes": 33068,
        "share": 15.38
      },
      {
        "name": "Krzysztof Piotr Jasiński",
        "party": "konf",
        "votes": 21402,
        "share": 9.95
      }
    ]
  },
  {
    "id": 4,
    "name": "świdnicki, wałbrzyski, Wałbrzych",
    "counties": "świdnicki, wałbrzyski, Wałbrzych",
    "voivodeship": "dolnośląskie",
    "sejmDistrictId": 2,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 233820,
    "validVotes2023": 161314,
    "turnout2023": 69.0,
    "sejmShares2023": {
      "ko": 39.62,
      "pis": 30.99,
      "td": 11.57,
      "nl": 8.76,
      "konf": 5.96,
      "inne": 3.1
    },
    "winner2023": {
      "name": "Agnieszka Maria Kołacz-Leszczyńska",
      "party": "ko",
      "bloc": "pakt",
      "votes": 94659,
      "share": 58.68,
      "marginVotes": 43656,
      "marginPp": 27.06,
      "runnerUp": "Renata Teresa Wierzbicka",
      "runnerUpParty": "pis",
      "runnerUpShare": 31.62
    },
    "candidates2023": [
      {
        "name": "Agnieszka Maria Kołacz-Leszczyńska",
        "party": "ko",
        "votes": 94659,
        "share": 58.68
      },
      {
        "name": "Renata Teresa Wierzbicka",
        "party": "pis",
        "votes": 51003,
        "share": 31.62
      },
      {
        "name": "Piotr Ludkowski",
        "party": "konf",
        "votes": 15652,
        "share": 9.7
      }
    ]
  },
  {
    "id": 5,
    "name": "dzierżoniowski, kłodzki, ząbkowicki",
    "counties": "dzierżoniowski, kłodzki, ząbkowicki",
    "voivodeship": "dolnośląskie",
    "sejmDistrictId": 2,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 243037,
    "validVotes2023": 156821,
    "turnout2023": 64.5,
    "sejmShares2023": {
      "ko": 34.71,
      "pis": 35.69,
      "td": 12.68,
      "nl": 7.2,
      "konf": 6.09,
      "inne": 3.63
    },
    "winner2023": {
      "name": "Aleksander Jakub Szwed",
      "party": "pis",
      "bloc": "pis",
      "votes": 56101,
      "share": 35.77,
      "marginVotes": 508,
      "marginPp": 0.32,
      "runnerUp": "Paweł Jarosław Gancarz",
      "runnerUpParty": "td",
      "runnerUpShare": 35.45
    },
    "candidates2023": [
      {
        "name": "Aleksander Jakub Szwed",
        "party": "pis",
        "votes": 56101,
        "share": 35.77
      },
      {
        "name": "Paweł Jarosław Gancarz",
        "party": "td",
        "votes": 55593,
        "share": 35.45
      },
      {
        "name": "Andrzej Dyszewski",
        "party": "niez",
        "votes": 27568,
        "share": 17.58
      },
      {
        "name": "Jan Tadeusz Pokrywka",
        "party": "konf",
        "votes": 12429,
        "share": 7.93
      },
      {
        "name": "Sebastian Mariusz Grzyb",
        "party": "niez",
        "votes": 5130,
        "share": 3.27
      }
    ]
  },
  {
    "id": 6,
    "name": "górowski, milicki, oleśnicki (+6)",
    "counties": "górowski, milicki, oleśnicki, oławski, strzeliński, średzki, trzebnicki, wołowski, wrocławski",
    "voivodeship": "dolnośląskie",
    "sejmDistrictId": 3,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 497725,
    "validVotes2023": 364252,
    "turnout2023": 73.2,
    "sejmShares2023": {
      "ko": 32.62,
      "pis": 32.28,
      "td": 14.01,
      "nl": 8.42,
      "konf": 7.35,
      "inne": 5.32
    },
    "winner2023": {
      "name": "Kazimierz Michał Ujazdowski",
      "party": "td",
      "bloc": "pakt",
      "votes": 177158,
      "share": 48.64,
      "marginVotes": 53830,
      "marginPp": 14.78,
      "runnerUp": "Jarosław Wojciech Obremski",
      "runnerUpParty": "pis",
      "runnerUpShare": 33.86
    },
    "candidates2023": [
      {
        "name": "Kazimierz Michał Ujazdowski",
        "party": "td",
        "votes": 177158,
        "share": 48.64
      },
      {
        "name": "Jarosław Wojciech Obremski",
        "party": "pis",
        "votes": 123328,
        "share": 33.86
      },
      {
        "name": "Michał Marcin Rado",
        "party": "bs",
        "votes": 63766,
        "share": 17.51
      }
    ]
  },
  {
    "id": 7,
    "name": "Część miasta na prawach powiatu Wrocław",
    "counties": "Część miasta na prawach powiatu Wrocław",
    "voivodeship": "dolnośląskie",
    "sejmDistrictId": 3,
    "hasAbroad": false,
    "isSplitCity": true,
    "electorate2023": 233339,
    "validVotes2023": 185932,
    "turnout2023": 79.7,
    "sejmShares2023": {
      "ko": 40.81,
      "pis": 21.64,
      "td": 13.5,
      "nl": 13.97,
      "konf": 6.64,
      "inne": 3.45
    },
    "winner2023": {
      "name": "Grzegorz Juliusz Schetyna",
      "party": "ko",
      "bloc": "pakt",
      "votes": 113815,
      "share": 61.21,
      "marginVotes": 72201,
      "marginPp": 38.83,
      "runnerUp": "Marcin Rafał Krzyżanowski",
      "runnerUpParty": "pis",
      "runnerUpShare": 22.38
    },
    "candidates2023": [
      {
        "name": "Grzegorz Juliusz Schetyna",
        "party": "ko",
        "votes": 113815,
        "share": 61.21
      },
      {
        "name": "Marcin Rafał Krzyżanowski",
        "party": "pis",
        "votes": 41614,
        "share": 22.38
      },
      {
        "name": "Gaja Gabriela Tyralska",
        "party": "bs",
        "votes": 30503,
        "share": 16.41
      }
    ]
  },
  {
    "id": 8,
    "name": "Część miasta na prawach powiatu Wrocław",
    "counties": "Część miasta na prawach powiatu Wrocław",
    "voivodeship": "dolnośląskie",
    "sejmDistrictId": 3,
    "hasAbroad": false,
    "isSplitCity": true,
    "electorate2023": 275219,
    "validVotes2023": 219304,
    "turnout2023": 79.7,
    "sejmShares2023": {
      "ko": 40.81,
      "pis": 21.64,
      "td": 13.5,
      "nl": 13.97,
      "konf": 6.64,
      "inne": 3.45
    },
    "winner2023": {
      "name": "Barbara Grażyna Zdrojewska",
      "party": "ko",
      "bloc": "pakt",
      "votes": 136168,
      "share": 62.09,
      "marginVotes": 83944,
      "marginPp": 38.28,
      "runnerUp": "Małgorzata Maria Calińska-Mayer",
      "runnerUpParty": "pis",
      "runnerUpShare": 23.81
    },
    "candidates2023": [
      {
        "name": "Barbara Grażyna Zdrojewska",
        "party": "ko",
        "votes": 136168,
        "share": 62.09
      },
      {
        "name": "Małgorzata Maria Calińska-Mayer",
        "party": "pis",
        "votes": 52224,
        "share": 23.81
      },
      {
        "name": "Jerzy Andrzej Michalak",
        "party": "bs",
        "votes": 30912,
        "share": 14.1
      }
    ]
  },
  {
    "id": 9,
    "name": "bydgoski, świecki, tucholski (+1)",
    "counties": "bydgoski, świecki, tucholski, Bydgoszcz",
    "voivodeship": "kujawsko-pomorskie",
    "sejmDistrictId": 4,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 447269,
    "validVotes2023": 328979,
    "turnout2023": 73.6,
    "sejmShares2023": {
      "ko": 36.89,
      "pis": 28.19,
      "td": 15.04,
      "nl": 10.47,
      "konf": 6.49,
      "inne": 2.93
    },
    "winner2023": {
      "name": "Andrzej Kobiak",
      "party": "ko",
      "bloc": "pakt",
      "votes": 191824,
      "share": 58.31,
      "marginVotes": 97379,
      "marginPp": 29.6,
      "runnerUp": "Radosław Grzegorz Kempinski",
      "runnerUpParty": "pis",
      "runnerUpShare": 28.71
    },
    "candidates2023": [
      {
        "name": "Andrzej Kobiak",
        "party": "ko",
        "votes": 191824,
        "share": 58.31
      },
      {
        "name": "Radosław Grzegorz Kempinski",
        "party": "pis",
        "votes": 94445,
        "share": 28.71
      },
      {
        "name": "Krystyna Anna Jarocka",
        "party": "konf",
        "votes": 42710,
        "share": 12.98
      }
    ]
  },
  {
    "id": 10,
    "name": "inowrocławski, mogileński, nakielski (+2)",
    "counties": "inowrocławski, mogileński, nakielski, sępoleński, żniński",
    "voivodeship": "kujawsko-pomorskie",
    "sejmDistrictId": 4,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 298288,
    "validVotes2023": 204441,
    "turnout2023": 68.5,
    "sejmShares2023": {
      "ko": 31.94,
      "pis": 34.15,
      "td": 15.1,
      "nl": 9.02,
      "konf": 6.31,
      "inne": 3.48
    },
    "winner2023": {
      "name": "Ryszard Franciszek Brejza",
      "party": "ko",
      "bloc": "pakt",
      "votes": 90083,
      "share": 44.06,
      "marginVotes": 18412,
      "marginPp": 9.0,
      "runnerUp": "Mikołaj Bogdanowicz",
      "runnerUpParty": "pis",
      "runnerUpShare": 35.06
    },
    "candidates2023": [
      {
        "name": "Ryszard Franciszek Brejza",
        "party": "ko",
        "votes": 90083,
        "share": 44.06
      },
      {
        "name": "Mikołaj Bogdanowicz",
        "party": "pis",
        "votes": 71671,
        "share": 35.06
      },
      {
        "name": "Jarosław Latawiec",
        "party": "konf",
        "votes": 14848,
        "share": 7.26
      },
      {
        "name": "Łukasz Mikołaj Wegner",
        "party": "niez",
        "votes": 13931,
        "share": 6.81
      },
      {
        "name": "Sławomir Kazimierz Szeliga",
        "party": "bs",
        "votes": 13908,
        "share": 6.8
      }
    ]
  },
  {
    "id": 11,
    "name": "chełmiński, toruński, Toruń",
    "counties": "chełmiński, toruński, Toruń",
    "voivodeship": "kujawsko-pomorskie",
    "sejmDistrictId": 5,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 265993,
    "validVotes2023": 192234,
    "turnout2023": 72.3,
    "sejmShares2023": {
      "ko": 36.02,
      "pis": 28.22,
      "td": 14.51,
      "nl": 12.09,
      "konf": 6.43,
      "inne": 2.72
    },
    "winner2023": {
      "name": "Tomasz Lenz",
      "party": "ko",
      "bloc": "pakt",
      "votes": 128755,
      "share": 66.98,
      "marginVotes": 65276,
      "marginPp": 33.96,
      "runnerUp": "Maria Mazurkiewicz",
      "runnerUpParty": "pis",
      "runnerUpShare": 33.02
    },
    "candidates2023": [
      {
        "name": "Tomasz Lenz",
        "party": "ko",
        "votes": 128755,
        "share": 66.98
      },
      {
        "name": "Maria Mazurkiewicz",
        "party": "pis",
        "votes": 63479,
        "share": 33.02
      }
    ]
  },
  {
    "id": 12,
    "name": "brodnicki, golubsko-dobrzyński, grudziądzki (+3)",
    "counties": "brodnicki, golubsko-dobrzyński, grudziądzki, rypiński, wąbrzeski, Grudziądz",
    "voivodeship": "kujawsko-pomorskie",
    "sejmDistrictId": 5,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 243614,
    "validVotes2023": 162215,
    "turnout2023": 66.6,
    "sejmShares2023": {
      "ko": 26.13,
      "pis": 36.32,
      "td": 18.52,
      "nl": 9.03,
      "konf": 6.58,
      "inne": 3.42
    },
    "winner2023": {
      "name": "Ryszard Jakub Bober",
      "party": "td",
      "bloc": "pakt",
      "votes": 82726,
      "share": 51.0,
      "marginVotes": 27320,
      "marginPp": 16.84,
      "runnerUp": "Józef Jan Ramlau",
      "runnerUpParty": "pis",
      "runnerUpShare": 34.16
    },
    "candidates2023": [
      {
        "name": "Ryszard Jakub Bober",
        "party": "td",
        "votes": 82726,
        "share": 51.0
      },
      {
        "name": "Józef Jan Ramlau",
        "party": "pis",
        "votes": 55406,
        "share": 34.16
      },
      {
        "name": "Adam Krzysztof Rybiński",
        "party": "konf",
        "votes": 16333,
        "share": 10.07
      },
      {
        "name": "Zbigniew Adamczyk",
        "party": "niez",
        "votes": 7750,
        "share": 4.78
      }
    ]
  },
  {
    "id": 13,
    "name": "aleksandrowski, lipnowski, radziejowski (+2)",
    "counties": "aleksandrowski, lipnowski, radziejowski, włocławski, Włocławek",
    "voivodeship": "kujawsko-pomorskie",
    "sejmDistrictId": 5,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 269829,
    "validVotes2023": 180014,
    "turnout2023": 66.7,
    "sejmShares2023": {
      "ko": 25.49,
      "pis": 38.41,
      "td": 14.4,
      "nl": 12.32,
      "konf": 6.11,
      "inne": 3.27
    },
    "winner2023": {
      "name": "Krzysztof Aleksander Kukucki",
      "party": "nl",
      "bloc": "pakt",
      "votes": 82899,
      "share": 46.05,
      "marginVotes": 16983,
      "marginPp": 9.43,
      "runnerUp": "Józef Mikołaj Łyczak",
      "runnerUpParty": "pis",
      "runnerUpShare": 36.62
    },
    "candidates2023": [
      {
        "name": "Krzysztof Aleksander Kukucki",
        "party": "nl",
        "votes": 82899,
        "share": 46.05
      },
      {
        "name": "Józef Mikołaj Łyczak",
        "party": "pis",
        "votes": 65916,
        "share": 36.62
      },
      {
        "name": "Jakub Andrzej Lisiecki",
        "party": "konf",
        "votes": 17480,
        "share": 9.71
      },
      {
        "name": "Sławomir Andrzej Skrodzki",
        "party": "bs",
        "votes": 13719,
        "share": 7.62
      }
    ]
  },
  {
    "id": 14,
    "name": "lubartowski, łukowski, opolski (+2)",
    "counties": "lubartowski, łukowski, opolski, puławski, rycki",
    "voivodeship": "lubelskie",
    "sejmDistrictId": 6,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 320897,
    "validVotes2023": 224985,
    "turnout2023": 70.1,
    "sejmShares2023": {
      "ko": 16.3,
      "pis": 50.82,
      "td": 14.78,
      "nl": 4.76,
      "konf": 8.6,
      "inne": 4.74
    },
    "winner2023": {
      "name": "Stanisław Gogacz",
      "party": "pis",
      "bloc": "pis",
      "votes": 118844,
      "share": 52.82,
      "marginVotes": 46836,
      "marginPp": 20.81,
      "runnerUp": "Jan Bogdan Rajchel",
      "runnerUpParty": "ko",
      "runnerUpShare": 32.01
    },
    "candidates2023": [
      {
        "name": "Stanisław Gogacz",
        "party": "pis",
        "votes": 118844,
        "share": 52.82
      },
      {
        "name": "Jan Bogdan Rajchel",
        "party": "ko",
        "votes": 72008,
        "share": 32.01
      },
      {
        "name": "Artur Adam Pietras",
        "party": "konf",
        "votes": 34133,
        "share": 15.17
      }
    ]
  },
  {
    "id": 15,
    "name": "janowski, kraśnicki, lubelski (+2)",
    "counties": "janowski, kraśnicki, lubelski, łęczyński, świdnicki",
    "voivodeship": "lubelskie",
    "sejmDistrictId": 6,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 325101,
    "validVotes2023": 227622,
    "turnout2023": 70.0,
    "sejmShares2023": {
      "ko": 15.93,
      "pis": 50.75,
      "td": 15.28,
      "nl": 5.04,
      "konf": 8.8,
      "inne": 4.2
    },
    "winner2023": {
      "name": "Grzegorz Czelej",
      "party": "pis",
      "bloc": "pis",
      "votes": 119498,
      "share": 52.5,
      "marginVotes": 47504,
      "marginPp": 20.87,
      "runnerUp": "Stanisław Jan Mazur",
      "runnerUpParty": "nl",
      "runnerUpShare": 31.63
    },
    "candidates2023": [
      {
        "name": "Grzegorz Czelej",
        "party": "pis",
        "votes": 119498,
        "share": 52.5
      },
      {
        "name": "Stanisław Jan Mazur",
        "party": "nl",
        "votes": 71994,
        "share": 31.63
      },
      {
        "name": "Michał Wypych",
        "party": "konf",
        "votes": 36130,
        "share": 15.87
      }
    ]
  },
  {
    "id": 16,
    "name": "Lublin",
    "counties": "Lublin",
    "voivodeship": "lubelskie",
    "sejmDistrictId": 6,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 257526,
    "validVotes2023": 192467,
    "turnout2023": 74.7,
    "sejmShares2023": {
      "ko": 30.21,
      "pis": 32.98,
      "td": 17.84,
      "nl": 7.64,
      "konf": 7.62,
      "inne": 3.7
    },
    "winner2023": {
      "name": "Jacek Szczęsny Trela",
      "party": "td",
      "bloc": "pakt",
      "votes": 93316,
      "share": 48.48,
      "marginVotes": 28034,
      "marginPp": 14.56,
      "runnerUp": "Lech Stanisław Sprawka",
      "runnerUpParty": "pis",
      "runnerUpShare": 33.92
    },
    "candidates2023": [
      {
        "name": "Jacek Szczęsny Trela",
        "party": "td",
        "votes": 93316,
        "share": 48.48
      },
      {
        "name": "Lech Stanisław Sprawka",
        "party": "pis",
        "votes": 65282,
        "share": 33.92
      },
      {
        "name": "Mirosław Mariusz Piotrowski",
        "party": "konf",
        "votes": 19594,
        "share": 10.18
      },
      {
        "name": "Marcin Andrzej Nowak",
        "party": "niez",
        "votes": 7580,
        "share": 3.94
      },
      {
        "name": "Mieczysław Antoni Konarski",
        "party": "niez",
        "votes": 6695,
        "share": 3.48
      }
    ]
  },
  {
    "id": 17,
    "name": "bialski, parczewski, radzyński (+1)",
    "counties": "bialski, parczewski, radzyński, Biała Podlaska",
    "voivodeship": "lubelskie",
    "sejmDistrictId": 7,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 196250,
    "validVotes2023": 132417,
    "turnout2023": 67.5,
    "sejmShares2023": {
      "ko": 17.33,
      "pis": 49.2,
      "td": 13.82,
      "nl": 5.66,
      "konf": 7.9,
      "inne": 6.09
    },
    "winner2023": {
      "name": "Grzegorz Michał Bierecki",
      "party": "pis",
      "bloc": "pis",
      "votes": 71167,
      "share": 53.74,
      "marginVotes": 9917,
      "marginPp": 7.48,
      "runnerUp": "Marek Artur Sulima",
      "runnerUpParty": "td",
      "runnerUpShare": 46.26
    },
    "candidates2023": [
      {
        "name": "Grzegorz Michał Bierecki",
        "party": "pis",
        "votes": 71167,
        "share": 53.74
      },
      {
        "name": "Marek Artur Sulima",
        "party": "td",
        "votes": 61250,
        "share": 46.26
      }
    ]
  },
  {
    "id": 18,
    "name": "chełmski, krasnostawski, włodawski (+1)",
    "counties": "chełmski, krasnostawski, włodawski, Chełm",
    "voivodeship": "lubelskie",
    "sejmDistrictId": 7,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 182417,
    "validVotes2023": 115140,
    "turnout2023": 63.1,
    "sejmShares2023": {
      "ko": 21.58,
      "pis": 47.29,
      "td": 11.33,
      "nl": 7.29,
      "konf": 7.72,
      "inne": 4.79
    },
    "winner2023": {
      "name": "Józef Zając",
      "party": "niez",
      "bloc": "pakt",
      "votes": 50763,
      "share": 44.09,
      "marginVotes": 4009,
      "marginPp": 3.48,
      "runnerUp": "Kamila Grzywaczewska",
      "runnerUpParty": "pis",
      "runnerUpShare": 40.61
    },
    "candidates2023": [
      {
        "name": "Józef Zając",
        "party": "niez",
        "votes": 50763,
        "share": 44.09
      },
      {
        "name": "Kamila Grzywaczewska",
        "party": "pis",
        "votes": 46754,
        "share": 40.61
      },
      {
        "name": "Jolanta Duda",
        "party": "konf",
        "votes": 17623,
        "share": 15.31
      }
    ]
  },
  {
    "id": 19,
    "name": "biłgorajski, hrubieszowski, tomaszowski (+2)",
    "counties": "biłgorajski, hrubieszowski, tomaszowski, zamojski, Zamość",
    "voivodeship": "lubelskie",
    "sejmDistrictId": 7,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 314444,
    "validVotes2023": 205106,
    "turnout2023": 65.2,
    "sejmShares2023": {
      "ko": 15.08,
      "pis": 53.74,
      "td": 13.5,
      "nl": 4.65,
      "konf": 7.76,
      "inne": 5.27
    },
    "winner2023": {
      "name": "Jerzy Mieczysław Chróścikowski",
      "party": "pis",
      "bloc": "pis",
      "votes": 97647,
      "share": 47.61,
      "marginVotes": 55605,
      "marginPp": 27.11,
      "runnerUp": "Marek Lipiec",
      "runnerUpParty": "ko",
      "runnerUpShare": 20.5
    },
    "candidates2023": [
      {
        "name": "Jerzy Mieczysław Chróścikowski",
        "party": "pis",
        "votes": 97647,
        "share": 47.61
      },
      {
        "name": "Marek Lipiec",
        "party": "ko",
        "votes": 42042,
        "share": 20.5
      },
      {
        "name": "Arkadiusz Tomasz Bratkowski",
        "party": "niez",
        "votes": 23238,
        "share": 11.33
      },
      {
        "name": "Dariusz Zbigniew Zagdański",
        "party": "konf",
        "votes": 18622,
        "share": 9.08
      },
      {
        "name": "Rafał Kowalik",
        "party": "bs",
        "votes": 15654,
        "share": 7.63
      },
      {
        "name": "Marek Poznański",
        "party": "niez",
        "votes": 7903,
        "share": 3.85
      }
    ]
  },
  {
    "id": 20,
    "name": "krośnieński, świebodziński, zielonogórski (+1)",
    "counties": "krośnieński, świebodziński, zielonogórski, Zielona Góra",
    "voivodeship": "lubuskie",
    "sejmDistrictId": 8,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 242707,
    "validVotes2023": 175910,
    "turnout2023": 72.5,
    "sejmShares2023": {
      "ko": 41.35,
      "pis": 24.3,
      "td": 14.79,
      "nl": 9.76,
      "konf": 6.23,
      "inne": 3.57
    },
    "winner2023": {
      "name": "Mirosław Różański",
      "party": "td",
      "bloc": "pakt",
      "votes": 104047,
      "share": 59.15,
      "marginVotes": 60440,
      "marginPp": 34.36,
      "runnerUp": "Grzegorz Przemysław Maćkowiak",
      "runnerUpParty": "pis",
      "runnerUpShare": 24.79
    },
    "candidates2023": [
      {
        "name": "Mirosław Różański",
        "party": "td",
        "votes": 104047,
        "share": 59.15
      },
      {
        "name": "Grzegorz Przemysław Maćkowiak",
        "party": "pis",
        "votes": 43607,
        "share": 24.79
      },
      {
        "name": "Rafał Zdzisław Adamczak",
        "party": "bs",
        "votes": 28256,
        "share": 16.06
      }
    ]
  },
  {
    "id": 21,
    "name": "gorzowski, międzyrzecki, słubicki (+3)",
    "counties": "gorzowski, międzyrzecki, słubicki, strzelecko-drezdenecki, sulęciński, Gorzów Wielkopolski",
    "voivodeship": "lubuskie",
    "sejmDistrictId": 8,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 281461,
    "validVotes2023": 187242,
    "turnout2023": 66.5,
    "sejmShares2023": {
      "ko": 36.54,
      "pis": 27.74,
      "td": 15.59,
      "nl": 9.57,
      "konf": 6.73,
      "inne": 3.84
    },
    "winner2023": {
      "name": "Władysław Komarnicki",
      "party": "ko",
      "bloc": "pakt",
      "votes": 108863,
      "share": 58.14,
      "marginVotes": 30484,
      "marginPp": 16.28,
      "runnerUp": "Tomasz Jaskuła",
      "runnerUpParty": "bs",
      "runnerUpShare": 41.86
    },
    "candidates2023": [
      {
        "name": "Władysław Komarnicki",
        "party": "ko",
        "votes": 108863,
        "share": 58.14
      },
      {
        "name": "Tomasz Jaskuła",
        "party": "bs",
        "votes": 78379,
        "share": 41.86
      }
    ]
  },
  {
    "id": 22,
    "name": "nowosolski, żagański, żarski (+1)",
    "counties": "nowosolski, żagański, żarski, wschowski",
    "voivodeship": "lubuskie",
    "sejmDistrictId": 8,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 217749,
    "validVotes2023": 143696,
    "turnout2023": 66.0,
    "sejmShares2023": {
      "ko": 34.95,
      "pis": 31.97,
      "td": 14.72,
      "nl": 8.27,
      "konf": 6.56,
      "inne": 3.52
    },
    "winner2023": {
      "name": "Wadim Tyszkiewicz",
      "party": "niez",
      "bloc": "pakt",
      "votes": 97636,
      "share": 67.95,
      "marginVotes": 51576,
      "marginPp": 35.9,
      "runnerUp": "Tomasz Jacek Kłosowski",
      "runnerUpParty": "pis",
      "runnerUpShare": 32.05
    },
    "candidates2023": [
      {
        "name": "Wadim Tyszkiewicz",
        "party": "niez",
        "votes": 97636,
        "share": 67.95
      },
      {
        "name": "Tomasz Jacek Kłosowski",
        "party": "pis",
        "votes": 46060,
        "share": 32.05
      }
    ]
  },
  {
    "id": 23,
    "name": "Część miasta na prawach powiatu Łódź",
    "counties": "Część miasta na prawach powiatu Łódź",
    "voivodeship": "łódzkie",
    "sejmDistrictId": 9,
    "hasAbroad": false,
    "isSplitCity": true,
    "electorate2023": 279988,
    "validVotes2023": 216545,
    "turnout2023": 77.3,
    "sejmShares2023": {
      "ko": 43.02,
      "pis": 24.9,
      "td": 11.62,
      "nl": 12.83,
      "konf": 5.31,
      "inne": 2.32
    },
    "winner2023": {
      "name": "Artur Jerzy Dunin",
      "party": "ko",
      "bloc": "pakt",
      "votes": 155496,
      "share": 71.81,
      "marginVotes": 94447,
      "marginPp": 43.62,
      "runnerUp": "Jan Tomaszewski",
      "runnerUpParty": "pis",
      "runnerUpShare": 28.19
    },
    "candidates2023": [
      {
        "name": "Artur Jerzy Dunin",
        "party": "ko",
        "votes": 155496,
        "share": 71.81
      },
      {
        "name": "Jan Tomaszewski",
        "party": "pis",
        "votes": 61049,
        "share": 28.19
      }
    ]
  },
  {
    "id": 24,
    "name": "łódzki wschodni, brzeziński, Część miasta na prawach powiatu Łódź",
    "counties": "łódzki wschodni, brzeziński, Część miasta na prawach powiatu Łódź",
    "voivodeship": "łódzkie",
    "sejmDistrictId": 9,
    "hasAbroad": false,
    "isSplitCity": true,
    "electorate2023": 301579,
    "validVotes2023": 233210,
    "turnout2023": 77.3,
    "sejmShares2023": {
      "ko": 39.26,
      "pis": 28.6,
      "td": 12.14,
      "nl": 11.64,
      "konf": 5.81,
      "inne": 2.54
    },
    "winner2023": {
      "name": "Krzysztof Kwiatkowski",
      "party": "niez",
      "bloc": "pakt",
      "votes": 139689,
      "share": 59.9,
      "marginVotes": 70948,
      "marginPp": 30.42,
      "runnerUp": "Piotr Adamczyk",
      "runnerUpParty": "pis",
      "runnerUpShare": 29.48
    },
    "candidates2023": [
      {
        "name": "Krzysztof Kwiatkowski",
        "party": "niez",
        "votes": 139689,
        "share": 59.9
      },
      {
        "name": "Piotr Adamczyk",
        "party": "pis",
        "votes": 68741,
        "share": 29.48
      },
      {
        "name": "Bogusław Piotr Ciupka",
        "party": "konf",
        "votes": 24780,
        "share": 10.63
      }
    ]
  },
  {
    "id": 25,
    "name": "kutnowski, łęczycki, łowicki (+1)",
    "counties": "kutnowski, łęczycki, łowicki, poddębicki",
    "voivodeship": "łódzkie",
    "sejmDistrictId": 11,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 204319,
    "validVotes2023": 143900,
    "turnout2023": 70.4,
    "sejmShares2023": {
      "ko": 21.2,
      "pis": 46.52,
      "td": 14.35,
      "nl": 7.22,
      "konf": 7.2,
      "inne": 3.5
    },
    "winner2023": {
      "name": "Przemysław Jacek Błaszczyk",
      "party": "pis",
      "bloc": "pis",
      "votes": 67405,
      "share": 46.84,
      "marginVotes": 18214,
      "marginPp": 12.66,
      "runnerUp": "Tadeusz Stanisław Gajda",
      "runnerUpParty": "td",
      "runnerUpShare": 34.18
    },
    "candidates2023": [
      {
        "name": "Przemysław Jacek Błaszczyk",
        "party": "pis",
        "votes": 67405,
        "share": 46.84
      },
      {
        "name": "Tadeusz Stanisław Gajda",
        "party": "td",
        "votes": 49191,
        "share": 34.18
      },
      {
        "name": "Kamil Sobol",
        "party": "konf",
        "votes": 14230,
        "share": 9.89
      },
      {
        "name": "Radosław Władysław Gajda",
        "party": "bs",
        "votes": 9814,
        "share": 6.82
      },
      {
        "name": "Dariusz Andrzej Pigłowski",
        "party": "niez",
        "votes": 3260,
        "share": 2.27
      }
    ]
  },
  {
    "id": 26,
    "name": "łaski, pabianicki, zgierski",
    "counties": "łaski, pabianicki, zgierski",
    "voivodeship": "łódzkie",
    "sejmDistrictId": 11,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 258302,
    "validVotes2023": 195659,
    "turnout2023": 75.7,
    "sejmShares2023": {
      "ko": 33.04,
      "pis": 33.94,
      "td": 13.45,
      "nl": 9.66,
      "konf": 6.58,
      "inne": 3.34
    },
    "winner2023": {
      "name": "Marcin Karpiński",
      "party": "nl",
      "bloc": "pakt",
      "votes": 98107,
      "share": 50.14,
      "marginVotes": 30332,
      "marginPp": 15.5,
      "runnerUp": "Maciej Adam Łuczak",
      "runnerUpParty": "pis",
      "runnerUpShare": 34.64
    },
    "candidates2023": [
      {
        "name": "Marcin Karpiński",
        "party": "nl",
        "votes": 98107,
        "share": 50.14
      },
      {
        "name": "Maciej Adam Łuczak",
        "party": "pis",
        "votes": 67775,
        "share": 34.64
      },
      {
        "name": "Klaudia Ewa Domagała",
        "party": "konf",
        "votes": 29777,
        "share": 15.22
      }
    ]
  },
  {
    "id": 27,
    "name": "pajęczański, sieradzki, wieluński (+2)",
    "counties": "pajęczański, sieradzki, wieluński, wieruszowski, zduńskowolski",
    "voivodeship": "łódzkie",
    "sejmDistrictId": 11,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 269254,
    "validVotes2023": 192164,
    "turnout2023": 71.4,
    "sejmShares2023": {
      "ko": 22.08,
      "pis": 45.39,
      "td": 15.69,
      "nl": 6.12,
      "konf": 6.79,
      "inne": 3.93
    },
    "winner2023": {
      "name": "Michał Seweryński",
      "party": "pis",
      "bloc": "pis",
      "votes": 87381,
      "share": 45.47,
      "marginVotes": 10172,
      "marginPp": 5.29,
      "runnerUp": "Dorota Helena Ryl",
      "runnerUpParty": "ko",
      "runnerUpShare": 40.18
    },
    "candidates2023": [
      {
        "name": "Michał Seweryński",
        "party": "pis",
        "votes": 87381,
        "share": 45.47
      },
      {
        "name": "Dorota Helena Ryl",
        "party": "ko",
        "votes": 77209,
        "share": 40.18
      },
      {
        "name": "Robert Szymczak",
        "party": "konf",
        "votes": 27574,
        "share": 14.35
      }
    ]
  },
  {
    "id": 28,
    "name": "bełchatowski, piotrkowski, radomszczański (+1)",
    "counties": "bełchatowski, piotrkowski, radomszczański, Piotrków Trybunalski",
    "voivodeship": "łódzkie",
    "sejmDistrictId": 10,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 293861,
    "validVotes2023": 214023,
    "turnout2023": 72.8,
    "sejmShares2023": {
      "ko": 22.76,
      "pis": 46.14,
      "td": 12.37,
      "nl": 6.54,
      "konf": 7.78,
      "inne": 4.41
    },
    "winner2023": {
      "name": "Wiesław Józef Dobkowski",
      "party": "pis",
      "bloc": "pis",
      "votes": 87843,
      "share": 41.04,
      "marginVotes": 13207,
      "marginPp": 6.17,
      "runnerUp": "Marek Marian Mazur",
      "runnerUpParty": "td",
      "runnerUpShare": 34.87
    },
    "candidates2023": [
      {
        "name": "Wiesław Józef Dobkowski",
        "party": "pis",
        "votes": 87843,
        "share": 41.04
      },
      {
        "name": "Marek Marian Mazur",
        "party": "td",
        "votes": 74636,
        "share": 34.87
      },
      {
        "name": "Marek Chrzanowski",
        "party": "bs",
        "votes": 18439,
        "share": 8.62
      },
      {
        "name": "Marek Łukasz Kwapisiewicz",
        "party": "konf",
        "votes": 17104,
        "share": 7.99
      },
      {
        "name": "Małgorzata Monika Janowska",
        "party": "pjj",
        "votes": 16001,
        "share": 7.48
      }
    ]
  },
  {
    "id": 29,
    "name": "opoczyński, rawski, skierniewicki (+2)",
    "counties": "opoczyński, rawski, skierniewicki, tomaszowski, Skierniewice",
    "voivodeship": "łódzkie",
    "sejmDistrictId": 10,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 246208,
    "validVotes2023": 183626,
    "turnout2023": 74.6,
    "sejmShares2023": {
      "ko": 20.45,
      "pis": 47.14,
      "td": 15.31,
      "nl": 6.21,
      "konf": 7.44,
      "inne": 3.45
    },
    "winner2023": {
      "name": "Rafał Michał Ambrozik",
      "party": "pis",
      "bloc": "pis",
      "votes": 84981,
      "share": 46.28,
      "marginVotes": 29424,
      "marginPp": 16.02,
      "runnerUp": "Józef Adam Matysiak",
      "runnerUpParty": "td",
      "runnerUpShare": 30.26
    },
    "candidates2023": [
      {
        "name": "Rafał Michał Ambrozik",
        "party": "pis",
        "votes": 84981,
        "share": 46.28
      },
      {
        "name": "Józef Adam Matysiak",
        "party": "td",
        "votes": 55557,
        "share": 30.26
      },
      {
        "name": "Andrzej Fąk",
        "party": "konf",
        "votes": 15375,
        "share": 8.37
      },
      {
        "name": "Rafał Skiba",
        "party": "niez",
        "votes": 14024,
        "share": 7.64
      },
      {
        "name": "Sylwester Wojciech Kucharski",
        "party": "bs",
        "votes": 13689,
        "share": 7.45
      }
    ]
  },
  {
    "id": 30,
    "name": "chrzanowski, myślenicki, oświęcimski (+2)",
    "counties": "chrzanowski, myślenicki, oświęcimski, suski, wadowicki",
    "voivodeship": "małopolskie",
    "sejmDistrictId": 12,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 492566,
    "validVotes2023": 363651,
    "turnout2023": 73.8,
    "sejmShares2023": {
      "ko": 24.24,
      "pis": 42.86,
      "td": 14.97,
      "nl": 6.04,
      "konf": 7.88,
      "inne": 4.0
    },
    "winner2023": {
      "name": "Andrzej Michał Pająk",
      "party": "pis",
      "bloc": "pis",
      "votes": 152526,
      "share": 41.94,
      "marginVotes": 6103,
      "marginPp": 1.68,
      "runnerUp": "Krzysztof Jan Klęczar",
      "runnerUpParty": "td",
      "runnerUpShare": 40.26
    },
    "candidates2023": [
      {
        "name": "Andrzej Michał Pająk",
        "party": "pis",
        "votes": 152526,
        "share": 41.94
      },
      {
        "name": "Krzysztof Jan Klęczar",
        "party": "td",
        "votes": 146423,
        "share": 40.26
      },
      {
        "name": "Dawid Łukajczyk",
        "party": "konf",
        "votes": 36911,
        "share": 10.15
      },
      {
        "name": "Zbigniew Józef Burzyński",
        "party": "niez",
        "votes": 18625,
        "share": 5.12
      },
      {
        "name": "Piotr Paweł Graczyk",
        "party": "niez",
        "votes": 9166,
        "share": 2.52
      }
    ]
  },
  {
    "id": 31,
    "name": "krakowski, miechowski, olkuski",
    "counties": "krakowski, miechowski, olkuski",
    "voivodeship": "małopolskie",
    "sejmDistrictId": 13,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 343878,
    "validVotes2023": 256226,
    "turnout2023": 74.5,
    "sejmShares2023": {
      "ko": 23.76,
      "pis": 41.48,
      "td": 15.84,
      "nl": 7.3,
      "konf": 8.11,
      "inne": 3.51
    },
    "winner2023": {
      "name": "Marek Pęk",
      "party": "pis",
      "bloc": "pis",
      "votes": 112571,
      "share": 43.93,
      "marginVotes": 5336,
      "marginPp": 2.08,
      "runnerUp": "Grzegorz Franciszek Małodobry",
      "runnerUpParty": "ko",
      "runnerUpShare": 41.85
    },
    "candidates2023": [
      {
        "name": "Marek Pęk",
        "party": "pis",
        "votes": 112571,
        "share": 43.93
      },
      {
        "name": "Grzegorz Franciszek Małodobry",
        "party": "ko",
        "votes": 107235,
        "share": 41.85
      },
      {
        "name": "Wiesław Adam Bator",
        "party": "niez",
        "votes": 20063,
        "share": 7.83
      },
      {
        "name": "Wojciech Piotr Ozdoba",
        "party": "niez",
        "votes": 16357,
        "share": 6.38
      }
    ]
  },
  {
    "id": 32,
    "name": "Część miasta na prawach powiatu Kraków",
    "counties": "Część miasta na prawach powiatu Kraków",
    "voivodeship": "małopolskie",
    "sejmDistrictId": 13,
    "hasAbroad": false,
    "isSplitCity": true,
    "electorate2023": 285743,
    "validVotes2023": 226345,
    "turnout2023": 79.2,
    "sejmShares2023": {
      "ko": 34.35,
      "pis": 25.07,
      "td": 17.39,
      "nl": 12.98,
      "konf": 7.51,
      "inne": 2.7
    },
    "winner2023": {
      "name": "Jerzy Feliks Fedorowicz",
      "party": "ko",
      "bloc": "pakt",
      "votes": 151792,
      "share": 67.06,
      "marginVotes": 77239,
      "marginPp": 34.12,
      "runnerUp": "Zbigniew Jan Cichoń",
      "runnerUpParty": "pis",
      "runnerUpShare": 32.94
    },
    "candidates2023": [
      {
        "name": "Jerzy Feliks Fedorowicz",
        "party": "ko",
        "votes": 151792,
        "share": 67.06
      },
      {
        "name": "Zbigniew Jan Cichoń",
        "party": "pis",
        "votes": 74553,
        "share": 32.94
      }
    ]
  },
  {
    "id": 33,
    "name": "Część miasta na prawach powiatu Kraków",
    "counties": "Część miasta na prawach powiatu Kraków",
    "voivodeship": "małopolskie",
    "sejmDistrictId": 13,
    "hasAbroad": false,
    "isSplitCity": true,
    "electorate2023": 328200,
    "validVotes2023": 259976,
    "turnout2023": 79.2,
    "sejmShares2023": {
      "ko": 34.35,
      "pis": 25.07,
      "td": 17.39,
      "nl": 12.98,
      "konf": 7.51,
      "inne": 2.7
    },
    "winner2023": {
      "name": "Bogdan Adam Klich",
      "party": "ko",
      "bloc": "pakt",
      "votes": 184334,
      "share": 70.9,
      "marginVotes": 108692,
      "marginPp": 41.8,
      "runnerUp": "Mateusz Małodziński",
      "runnerUpParty": "pis",
      "runnerUpShare": 29.1
    },
    "candidates2023": [
      {
        "name": "Bogdan Adam Klich",
        "party": "ko",
        "votes": 184334,
        "share": 70.9
      },
      {
        "name": "Mateusz Małodziński",
        "party": "pis",
        "votes": 75642,
        "share": 29.1
      }
    ]
  },
  {
    "id": 34,
    "name": "bocheński, brzeski, proszowicki (+1)",
    "counties": "bocheński, brzeski, proszowicki, wielicki",
    "voivodeship": "małopolskie",
    "sejmDistrictId": 15,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 289248,
    "validVotes2023": 211872,
    "turnout2023": 73.2,
    "sejmShares2023": {
      "ko": 17.59,
      "pis": 46.51,
      "td": 19.65,
      "nl": 4.21,
      "konf": 8.44,
      "inne": 3.59
    },
    "winner2023": {
      "name": "Włodzimierz Bernacki",
      "party": "pis",
      "bloc": "pis",
      "votes": 98347,
      "share": 46.42,
      "marginVotes": 23854,
      "marginPp": 11.26,
      "runnerUp": "Adam Janusz Korta",
      "runnerUpParty": "ko",
      "runnerUpShare": 35.16
    },
    "candidates2023": [
      {
        "name": "Włodzimierz Bernacki",
        "party": "pis",
        "votes": 98347,
        "share": 46.42
      },
      {
        "name": "Adam Janusz Korta",
        "party": "ko",
        "votes": 74493,
        "share": 35.16
      },
      {
        "name": "Radosław Michał Macoń",
        "party": "konf",
        "votes": 22378,
        "share": 10.56
      },
      {
        "name": "Bartłomiej Hubert Krzych",
        "party": "pjj",
        "votes": 16654,
        "share": 7.86
      }
    ]
  },
  {
    "id": 35,
    "name": "dąbrowski, tarnowski, Tarnów",
    "counties": "dąbrowski, tarnowski, Tarnów",
    "voivodeship": "małopolskie",
    "sejmDistrictId": 15,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 279329,
    "validVotes2023": 190131,
    "turnout2023": 68.1,
    "sejmShares2023": {
      "ko": 16.39,
      "pis": 51.08,
      "td": 17.51,
      "nl": 3.76,
      "konf": 7.48,
      "inne": 3.77
    },
    "winner2023": {
      "name": "Kazimierz Adam Wiatr",
      "party": "pis",
      "bloc": "pis",
      "votes": 89582,
      "share": 47.12,
      "marginVotes": 32733,
      "marginPp": 17.22,
      "runnerUp": "Stanisław Andrzej Sorys",
      "runnerUpParty": "td",
      "runnerUpShare": 29.9
    },
    "candidates2023": [
      {
        "name": "Kazimierz Adam Wiatr",
        "party": "pis",
        "votes": 89582,
        "share": 47.12
      },
      {
        "name": "Stanisław Andrzej Sorys",
        "party": "td",
        "votes": 56849,
        "share": 29.9
      },
      {
        "name": "Józef Sztorc",
        "party": "bs",
        "votes": 17027,
        "share": 8.96
      },
      {
        "name": "Mirosław Sergiusz Poświatowski",
        "party": "konf",
        "votes": 15694,
        "share": 8.25
      },
      {
        "name": "Dariusz Zbigniew Klich",
        "party": "pjj",
        "votes": 10979,
        "share": 5.77
      }
    ]
  },
  {
    "id": 36,
    "name": "limanowski, nowotarski, tatrzański",
    "counties": "limanowski, nowotarski, tatrzański",
    "voivodeship": "małopolskie",
    "sejmDistrictId": 14,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 303068,
    "validVotes2023": 203007,
    "turnout2023": 67.0,
    "sejmShares2023": {
      "ko": 15.71,
      "pis": 53.5,
      "td": 11.88,
      "nl": 3.08,
      "konf": 8.75,
      "inne": 7.09
    },
    "winner2023": {
      "name": "Jan Wincenty Hamerski",
      "party": "pis",
      "bloc": "pis",
      "votes": 109899,
      "share": 54.14,
      "marginVotes": 52602,
      "marginPp": 25.92,
      "runnerUp": "Bogusław Waksmundzki",
      "runnerUpParty": "niez",
      "runnerUpShare": 28.22
    },
    "candidates2023": [
      {
        "name": "Jan Wincenty Hamerski",
        "party": "pis",
        "votes": 109899,
        "share": 54.14
      },
      {
        "name": "Bogusław Waksmundzki",
        "party": "niez",
        "votes": 57297,
        "share": 28.22
      },
      {
        "name": "Krzysztof Chmura",
        "party": "konf",
        "votes": 35811,
        "share": 17.64
      }
    ]
  },
  {
    "id": 37,
    "name": "gorlicki, nowosądecki, Nowy Sącz",
    "counties": "gorlicki, nowosądecki, Nowy Sącz",
    "voivodeship": "małopolskie",
    "sejmDistrictId": 14,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 306672,
    "validVotes2023": 220188,
    "turnout2023": 71.8,
    "sejmShares2023": {
      "ko": 16.47,
      "pis": 53.95,
      "td": 11.3,
      "nl": 3.28,
      "konf": 8.71,
      "inne": 6.29
    },
    "winner2023": {
      "name": "Wiktor Michał Durlak",
      "party": "pis",
      "bloc": "pis",
      "votes": 116069,
      "share": 52.71,
      "marginVotes": 55369,
      "marginPp": 25.14,
      "runnerUp": "Stanisław Wojciech Pasoń",
      "runnerUpParty": "td",
      "runnerUpShare": 27.57
    },
    "candidates2023": [
      {
        "name": "Wiktor Michał Durlak",
        "party": "pis",
        "votes": 116069,
        "share": 52.71
      },
      {
        "name": "Stanisław Wojciech Pasoń",
        "party": "td",
        "votes": 60700,
        "share": 27.57
      },
      {
        "name": "Jarosław Jerzy Jakubowski",
        "party": "konf",
        "votes": 24285,
        "share": 11.03
      },
      {
        "name": "Beata Kalisz",
        "party": "bs",
        "votes": 19134,
        "share": 8.69
      }
    ]
  },
  {
    "id": 38,
    "name": "gostyniński, płocki, sierpecki (+3)",
    "counties": "gostyniński, płocki, sierpecki, sochaczewski, żyrardowski, Płock",
    "voivodeship": "mazowieckie",
    "sejmDistrictId": 16,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 370536,
    "validVotes2023": 267024,
    "turnout2023": 72.1,
    "sejmShares2023": {
      "ko": 24.06,
      "pis": 41.55,
      "td": 17.99,
      "nl": 6.59,
      "konf": 6.35,
      "inne": 3.46
    },
    "winner2023": {
      "name": "Waldemar Pawlak",
      "party": "td",
      "bloc": "pakt",
      "votes": 113143,
      "share": 42.37,
      "marginVotes": 5876,
      "marginPp": 2.2,
      "runnerUp": "Marek Eryk Martynowski",
      "runnerUpParty": "pis",
      "runnerUpShare": 40.17
    },
    "candidates2023": [
      {
        "name": "Waldemar Pawlak",
        "party": "td",
        "votes": 113143,
        "share": 42.37
      },
      {
        "name": "Marek Eryk Martynowski",
        "party": "pis",
        "votes": 107267,
        "share": 40.17
      },
      {
        "name": "Adam Matyszewski",
        "party": "konf",
        "votes": 23828,
        "share": 8.92
      },
      {
        "name": "Sylwester Artur Osiński",
        "party": "bs",
        "votes": 22786,
        "share": 8.53
      }
    ]
  },
  {
    "id": 39,
    "name": "ciechanowski, mławski, płoński (+2)",
    "counties": "ciechanowski, mławski, płoński, przasnyski, żuromiński",
    "voivodeship": "mazowieckie",
    "sejmDistrictId": 16,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 256808,
    "validVotes2023": 170510,
    "turnout2023": 66.4,
    "sejmShares2023": {
      "ko": 19.86,
      "pis": 48.03,
      "td": 15.66,
      "nl": 6.42,
      "konf": 6.79,
      "inne": 3.25
    },
    "winner2023": {
      "name": "Krzysztof Bieńkowski",
      "party": "pis",
      "bloc": "pis",
      "votes": 80567,
      "share": 47.25,
      "marginVotes": 9163,
      "marginPp": 5.37,
      "runnerUp": "Jan Maria Jackowski",
      "runnerUpParty": "niez",
      "runnerUpShare": 41.88
    },
    "candidates2023": [
      {
        "name": "Krzysztof Bieńkowski",
        "party": "pis",
        "votes": 80567,
        "share": 47.25
      },
      {
        "name": "Jan Maria Jackowski",
        "party": "niez",
        "votes": 71404,
        "share": 41.88
      },
      {
        "name": "Gabriel Janowski",
        "party": "niez",
        "votes": 18539,
        "share": 10.87
      }
    ]
  },
  {
    "id": 40,
    "name": "legionowski, nowodworski, warszawski zachodni (+1)",
    "counties": "legionowski, nowodworski, warszawski zachodni, wołomiński",
    "voivodeship": "mazowieckie",
    "sejmDistrictId": 20,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 445920,
    "validVotes2023": 355665,
    "turnout2023": 79.8,
    "sejmShares2023": {
      "ko": 33.6,
      "pis": 33.81,
      "td": 14.3,
      "nl": 6.98,
      "konf": 7.26,
      "inne": 4.05
    },
    "winner2023": {
      "name": "Jolanta Emilia Hibner",
      "party": "ko",
      "bloc": "pakt",
      "votes": 171541,
      "share": 48.23,
      "marginVotes": 51612,
      "marginPp": 14.51,
      "runnerUp": "Adam Lubiak",
      "runnerUpParty": "pis",
      "runnerUpShare": 33.72
    },
    "candidates2023": [
      {
        "name": "Jolanta Emilia Hibner",
        "party": "ko",
        "votes": 171541,
        "share": 48.23
      },
      {
        "name": "Adam Lubiak",
        "party": "pis",
        "votes": 119929,
        "share": 33.72
      },
      {
        "name": "Urszula Barbara Krawczyk",
        "party": "bs",
        "votes": 42140,
        "share": 11.85
      },
      {
        "name": "Robert Roguski",
        "party": "niez",
        "votes": 22055,
        "share": 6.2
      }
    ]
  },
  {
    "id": 41,
    "name": "grodziski, otwocki, piaseczyński (+1)",
    "counties": "grodziski, otwocki, piaseczyński, pruszkowski",
    "voivodeship": "mazowieckie",
    "sejmDistrictId": 20,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 451037,
    "validVotes2023": 370670,
    "turnout2023": 82.2,
    "sejmShares2023": {
      "ko": 36.8,
      "pis": 29.74,
      "td": 15.8,
      "nl": 7.13,
      "konf": 6.87,
      "inne": 3.66
    },
    "winner2023": {
      "name": "Michał Tomasz Kamiński",
      "party": "td",
      "bloc": "pakt",
      "votes": 198074,
      "share": 53.44,
      "marginVotes": 89244,
      "marginPp": 24.08,
      "runnerUp": "Barbara Jadwiga Socha",
      "runnerUpParty": "pis",
      "runnerUpShare": 29.36
    },
    "candidates2023": [
      {
        "name": "Michał Tomasz Kamiński",
        "party": "td",
        "votes": 198074,
        "share": 53.44
      },
      {
        "name": "Barbara Jadwiga Socha",
        "party": "pis",
        "votes": 108830,
        "share": 29.36
      },
      {
        "name": "Paweł Walo",
        "party": "konf",
        "votes": 34945,
        "share": 9.43
      },
      {
        "name": "Łukasz Paweł Malczyk",
        "party": "bs",
        "votes": 28821,
        "share": 7.78
      }
    ]
  },
  {
    "id": 42,
    "name": "Dzielnice m.st. Warszawy: Praga-Południe, Praga-Północ, Rembertów, Targówek, Wesoła",
    "counties": "Dzielnice m.st. Warszawy: Praga-Południe, Praga-Północ, Rembertów, Targówek, Wesoła",
    "voivodeship": "mazowieckie",
    "sejmDistrictId": 19,
    "hasAbroad": false,
    "isSplitCity": true,
    "electorate2023": 310977,
    "validVotes2023": 255474,
    "turnout2023": 82.2,
    "sejmShares2023": {
      "ko": 42.26,
      "pis": 22.07,
      "td": 13.78,
      "nl": 12.94,
      "konf": 6.38,
      "inne": 2.57
    },
    "winner2023": {
      "name": "Marek Stefan Borowski",
      "party": "ko",
      "bloc": "pakt",
      "votes": 178104,
      "share": 69.72,
      "marginVotes": 100734,
      "marginPp": 39.44,
      "runnerUp": "Wojciech Jakub Zabłocki",
      "runnerUpParty": "pis",
      "runnerUpShare": 30.28
    },
    "candidates2023": [
      {
        "name": "Marek Stefan Borowski",
        "party": "ko",
        "votes": 178104,
        "share": 69.72
      },
      {
        "name": "Wojciech Jakub Zabłocki",
        "party": "pis",
        "votes": 77370,
        "share": 30.28
      }
    ]
  },
  {
    "id": 43,
    "name": "Dzielnice m.st. Warszawy: Mokotów, Ursynów, Wawer, Wilanów",
    "counties": "Dzielnice m.st. Warszawy: Mokotów, Ursynów, Wawer, Wilanów",
    "voivodeship": "mazowieckie",
    "sejmDistrictId": 19,
    "hasAbroad": false,
    "isSplitCity": true,
    "electorate2023": 376637,
    "validVotes2023": 309415,
    "turnout2023": 82.2,
    "sejmShares2023": {
      "ko": 42.26,
      "pis": 22.07,
      "td": 13.78,
      "nl": 12.94,
      "konf": 6.38,
      "inne": 2.57
    },
    "winner2023": {
      "name": "Małgorzata Maria Kidawa-Błońska",
      "party": "ko",
      "bloc": "pakt",
      "votes": 231122,
      "share": 74.7,
      "marginVotes": 152829,
      "marginPp": 49.4,
      "runnerUp": "Alvin Gajadhur",
      "runnerUpParty": "pis",
      "runnerUpShare": 25.3
    },
    "candidates2023": [
      {
        "name": "Małgorzata Maria Kidawa-Błońska",
        "party": "ko",
        "votes": 231122,
        "share": 74.7
      },
      {
        "name": "Alvin Gajadhur",
        "party": "pis",
        "votes": 78293,
        "share": 25.3
      }
    ]
  },
  {
    "id": 44,
    "name": "Dzielnice m.st. Warszawy: Białołęka, Bielany, Śródmieście, Żoliborz",
    "counties": "Dzielnice m.st. Warszawy: Białołęka, Bielany, Śródmieście, Żoliborz",
    "voivodeship": "mazowieckie",
    "sejmDistrictId": 19,
    "hasAbroad": true,
    "isSplitCity": true,
    "electorate2023": 325041,
    "validVotes2023": 821798,
    "turnout2023": 74.4,
    "sejmShares2023": {
      "ko": 42.26,
      "pis": 22.08,
      "td": 13.78,
      "nl": 12.94,
      "konf": 6.38,
      "inne": 2.57
    },
    "winner2023": {
      "name": "Adam Piotr Bodnar",
      "party": "ko",
      "bloc": "pakt",
      "votes": 628442,
      "share": 76.47,
      "marginVotes": 435086,
      "marginPp": 52.94,
      "runnerUp": "Alicja Żebrowska",
      "runnerUpParty": "pis",
      "runnerUpShare": 23.53
    },
    "candidates2023": [
      {
        "name": "Adam Piotr Bodnar",
        "party": "ko",
        "votes": 628442,
        "share": 76.47
      },
      {
        "name": "Alicja Żebrowska",
        "party": "pis",
        "votes": 193356,
        "share": 23.53
      }
    ]
  },
  {
    "id": 45,
    "name": "Dzielnice m.st. Warszawy: Bemowo, Ochota, Ursus, Włochy, Wola",
    "counties": "Dzielnice m.st. Warszawy: Bemowo, Ochota, Ursus, Włochy, Wola",
    "voivodeship": "mazowieckie",
    "sejmDistrictId": 19,
    "hasAbroad": false,
    "isSplitCity": true,
    "electorate2023": 344559,
    "validVotes2023": 283062,
    "turnout2023": 82.2,
    "sejmShares2023": {
      "ko": 42.26,
      "pis": 22.07,
      "td": 13.78,
      "nl": 12.94,
      "konf": 6.38,
      "inne": 2.57
    },
    "winner2023": {
      "name": "Magdalena Agnieszka Biejat",
      "party": "nl",
      "bloc": "pakt",
      "votes": 204934,
      "share": 72.4,
      "marginVotes": 126806,
      "marginPp": 44.8,
      "runnerUp": "Michał Grodzki",
      "runnerUpParty": "pis",
      "runnerUpShare": 27.6
    },
    "candidates2023": [
      {
        "name": "Magdalena Agnieszka Biejat",
        "party": "nl",
        "votes": 204934,
        "share": 72.4
      },
      {
        "name": "Michał Grodzki",
        "party": "pis",
        "votes": 78128,
        "share": 27.6
      }
    ]
  },
  {
    "id": 46,
    "name": "makowski, ostrołęcki, ostrowski (+3)",
    "counties": "makowski, ostrołęcki, ostrowski, pułtuski, wyszkowski, Ostrołęka",
    "voivodeship": "mazowieckie",
    "sejmDistrictId": 18,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 293317,
    "validVotes2023": 206763,
    "turnout2023": 70.5,
    "sejmShares2023": {
      "ko": 16.9,
      "pis": 49.09,
      "td": 17.02,
      "nl": 5.04,
      "konf": 8.11,
      "inne": 3.84
    },
    "winner2023": {
      "name": "Robert Adam Mamątow",
      "party": "pis",
      "bloc": "pis",
      "votes": 89104,
      "share": 43.09,
      "marginVotes": 30071,
      "marginPp": 14.54,
      "runnerUp": "Grzegorz Nowosielski",
      "runnerUpParty": "td",
      "runnerUpShare": 28.55
    },
    "candidates2023": [
      {
        "name": "Robert Adam Mamątow",
        "party": "pis",
        "votes": 89104,
        "share": 43.09
      },
      {
        "name": "Grzegorz Nowosielski",
        "party": "td",
        "votes": 59033,
        "share": 28.55
      },
      {
        "name": "Mirosław Jan Augustyniak",
        "party": "niez",
        "votes": 30389,
        "share": 14.7
      },
      {
        "name": "Adam Kasjaniuk",
        "party": "konf",
        "votes": 18117,
        "share": 8.76
      },
      {
        "name": "Bogusław Rogalski",
        "party": "niez",
        "votes": 6007,
        "share": 2.91
      },
      {
        "name": "Zbigniew Dąbrowski",
        "party": "niez",
        "votes": 4113,
        "share": 1.99
      }
    ]
  },
  {
    "id": 47,
    "name": "garwoliński, miński, węgrowski",
    "counties": "garwoliński, miński, węgrowski",
    "voivodeship": "mazowieckie",
    "sejmDistrictId": 18,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 258876,
    "validVotes2023": 188133,
    "turnout2023": 72.7,
    "sejmShares2023": {
      "ko": 21.85,
      "pis": 46.52,
      "td": 14.71,
      "nl": 5.0,
      "konf": 7.81,
      "inne": 4.1
    },
    "winner2023": {
      "name": "Maciej Górski",
      "party": "pis",
      "bloc": "pis",
      "votes": 96148,
      "share": 51.11,
      "marginVotes": 4163,
      "marginPp": 2.22,
      "runnerUp": "Zbigniew Antoni Widelski",
      "runnerUpParty": "bs",
      "runnerUpShare": 48.89
    },
    "candidates2023": [
      {
        "name": "Maciej Górski",
        "party": "pis",
        "votes": 96148,
        "share": 51.11
      },
      {
        "name": "Zbigniew Antoni Widelski",
        "party": "bs",
        "votes": 91985,
        "share": 48.89
      }
    ]
  },
  {
    "id": 48,
    "name": "łosicki, siedlecki, sokołowski (+1)",
    "counties": "łosicki, siedlecki, sokołowski, Siedlce",
    "voivodeship": "mazowieckie",
    "sejmDistrictId": 18,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 184145,
    "validVotes2023": 135207,
    "turnout2023": 73.4,
    "sejmShares2023": {
      "ko": 16.86,
      "pis": 50.94,
      "td": 14.4,
      "nl": 4.33,
      "konf": 8.95,
      "inne": 4.51
    },
    "winner2023": {
      "name": "Waldemar Jerzy Kraska",
      "party": "pis",
      "bloc": "pis",
      "votes": 69725,
      "share": 51.57,
      "marginVotes": 29723,
      "marginPp": 21.98,
      "runnerUp": "Krzysztof Wawrzyniec Borkowski",
      "runnerUpParty": "niez",
      "runnerUpShare": 29.59
    },
    "candidates2023": [
      {
        "name": "Waldemar Jerzy Kraska",
        "party": "pis",
        "votes": 69725,
        "share": 51.57
      },
      {
        "name": "Krzysztof Wawrzyniec Borkowski",
        "party": "niez",
        "votes": 40002,
        "share": 29.59
      },
      {
        "name": "Paweł Wojciech Więckowski",
        "party": "konf",
        "votes": 16171,
        "share": 11.96
      },
      {
        "name": "Paweł Stanisław Wyrzykowski",
        "party": "niez",
        "votes": 9309,
        "share": 6.88
      }
    ]
  },
  {
    "id": 49,
    "name": "białobrzeski, grójecki, kozienicki (+1)",
    "counties": "białobrzeski, grójecki, kozienicki, przysuski",
    "voivodeship": "mazowieckie",
    "sejmDistrictId": 17,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 185155,
    "validVotes2023": 137348,
    "turnout2023": 74.2,
    "sejmShares2023": {
      "ko": 18.01,
      "pis": 49.35,
      "td": 16.75,
      "nl": 5.37,
      "konf": 7.15,
      "inne": 3.37
    },
    "winner2023": {
      "name": "Stanisław Karczewski",
      "party": "pis",
      "bloc": "pis",
      "votes": 71115,
      "share": 51.78,
      "marginVotes": 15921,
      "marginPp": 11.59,
      "runnerUp": "Leszek Janusz Przybytniak",
      "runnerUpParty": "td",
      "runnerUpShare": 40.19
    },
    "candidates2023": [
      {
        "name": "Stanisław Karczewski",
        "party": "pis",
        "votes": 71115,
        "share": 51.78
      },
      {
        "name": "Leszek Janusz Przybytniak",
        "party": "td",
        "votes": 55194,
        "share": 40.19
      },
      {
        "name": "Krzysztof Grzegorz Lechowski",
        "party": "niez",
        "votes": 11039,
        "share": 8.04
      }
    ]
  },
  {
    "id": 50,
    "name": "lipski, radomski, szydłowiecki (+2)",
    "counties": "lipski, radomski, szydłowiecki, zwoleński, Radom",
    "voivodeship": "mazowieckie",
    "sejmDistrictId": 17,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 349664,
    "validVotes2023": 252476,
    "turnout2023": 72.2,
    "sejmShares2023": {
      "ko": 22.57,
      "pis": 48.3,
      "td": 12.47,
      "nl": 5.32,
      "konf": 7.39,
      "inne": 3.94
    },
    "winner2023": {
      "name": "Wojciech Skurkiewicz",
      "party": "pis",
      "bloc": "pis",
      "votes": 121080,
      "share": 47.96,
      "marginVotes": 31511,
      "marginPp": 12.48,
      "runnerUp": "Cezary Edward Brymora",
      "runnerUpParty": "td",
      "runnerUpShare": 35.48
    },
    "candidates2023": [
      {
        "name": "Wojciech Skurkiewicz",
        "party": "pis",
        "votes": 121080,
        "share": 47.96
      },
      {
        "name": "Cezary Edward Brymora",
        "party": "td",
        "votes": 89569,
        "share": 35.48
      },
      {
        "name": "Jarosław Dąbrowski",
        "party": "konf",
        "votes": 22429,
        "share": 8.88
      },
      {
        "name": "Jacek Marian Nowak",
        "party": "bs",
        "votes": 13061,
        "share": 5.17
      },
      {
        "name": "Beata Mnich",
        "party": "niez",
        "votes": 6337,
        "share": 2.51
      }
    ]
  },
  {
    "id": 51,
    "name": "brzeski, kluczborski, namysłowski (+2)",
    "counties": "brzeski, kluczborski, namysłowski, nyski, prudnicki",
    "voivodeship": "opolskie",
    "sejmDistrictId": 21,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 289990,
    "validVotes2023": 189656,
    "turnout2023": 65.4,
    "sejmShares2023": {
      "ko": 30.18,
      "pis": 38.15,
      "td": 13.02,
      "nl": 6.73,
      "konf": 7.07,
      "inne": 4.84
    },
    "winner2023": {
      "name": "Tadeusz Jarmuziewicz",
      "party": "ko",
      "bloc": "pakt",
      "votes": 88689,
      "share": 46.76,
      "marginVotes": 13496,
      "marginPp": 7.11,
      "runnerUp": "Jerzy Czerwiński",
      "runnerUpParty": "pis",
      "runnerUpShare": 39.65
    },
    "candidates2023": [
      {
        "name": "Tadeusz Jarmuziewicz",
        "party": "ko",
        "votes": 88689,
        "share": 46.76
      },
      {
        "name": "Jerzy Czerwiński",
        "party": "pis",
        "votes": 75193,
        "share": 39.65
      },
      {
        "name": "Zbigniew Fabijaniak",
        "party": "konf",
        "votes": 25774,
        "share": 13.59
      }
    ]
  },
  {
    "id": 52,
    "name": "opolski, Opole",
    "counties": "opolski, Opole",
    "voivodeship": "opolskie",
    "sejmDistrictId": 21,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 192118,
    "validVotes2023": 130903,
    "turnout2023": 68.1,
    "sejmShares2023": {
      "ko": 39.91,
      "pis": 22.9,
      "td": 12.66,
      "nl": 8.94,
      "konf": 6.14,
      "inne": 9.45
    },
    "winner2023": {
      "name": "Piotr Jan Woźniak",
      "party": "nl",
      "bloc": "pakt",
      "votes": 68452,
      "share": 52.29,
      "marginVotes": 35391,
      "marginPp": 27.03,
      "runnerUp": "Marcin Remigiusz Lorenc",
      "runnerUpParty": "pis",
      "runnerUpShare": 25.26
    },
    "candidates2023": [
      {
        "name": "Piotr Jan Woźniak",
        "party": "nl",
        "votes": 68452,
        "share": 52.29
      },
      {
        "name": "Marcin Remigiusz Lorenc",
        "party": "pis",
        "votes": 33061,
        "share": 25.26
      },
      {
        "name": "Henryk Ryszard Lakwa",
        "party": "niez",
        "votes": 29390,
        "share": 22.45
      }
    ]
  },
  {
    "id": 53,
    "name": "głubczycki, kędzierzyńsko-kozielski, krapkowicki (+2)",
    "counties": "głubczycki, kędzierzyńsko-kozielski, krapkowicki, oleski, strzelecki",
    "voivodeship": "opolskie",
    "sejmDistrictId": 21,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 255081,
    "validVotes2023": 156433,
    "turnout2023": 61.3,
    "sejmShares2023": {
      "ko": 32.38,
      "pis": 29.97,
      "td": 12.47,
      "nl": 6.42,
      "konf": 6.09,
      "inne": 12.68
    },
    "winner2023": {
      "name": "Beniamin Wincenty Godyla",
      "party": "ko",
      "bloc": "pakt",
      "votes": 78843,
      "share": 50.4,
      "marginVotes": 30711,
      "marginPp": 19.63,
      "runnerUp": "Grzegorz Peczkis",
      "runnerUpParty": "pis",
      "runnerUpShare": 30.77
    },
    "candidates2023": [
      {
        "name": "Beniamin Wincenty Godyla",
        "party": "ko",
        "votes": 78843,
        "share": 50.4
      },
      {
        "name": "Grzegorz Peczkis",
        "party": "pis",
        "votes": 48132,
        "share": 30.77
      },
      {
        "name": "Herbert Wincenty Czaja",
        "party": "bs",
        "votes": 29458,
        "share": 18.83
      }
    ]
  },
  {
    "id": 54,
    "name": "leżajski, niżański, stalowowolski (+2)",
    "counties": "leżajski, niżański, stalowowolski, tarnobrzeski, Tarnobrzeg",
    "voivodeship": "podkarpackie",
    "sejmDistrictId": 23,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 254682,
    "validVotes2023": 168192,
    "turnout2023": 66.0,
    "sejmShares2023": {
      "ko": 17.01,
      "pis": 54.59,
      "td": 12.77,
      "nl": 4.2,
      "konf": 8.6,
      "inne": 2.84
    },
    "winner2023": {
      "name": "Janina Zofia Sagatowska",
      "party": "pis",
      "bloc": "pis",
      "votes": 89961,
      "share": 53.49,
      "marginVotes": 33149,
      "marginPp": 19.71,
      "runnerUp": "Paweł Bartoszek",
      "runnerUpParty": "td",
      "runnerUpShare": 33.78
    },
    "candidates2023": [
      {
        "name": "Janina Zofia Sagatowska",
        "party": "pis",
        "votes": 89961,
        "share": 53.49
      },
      {
        "name": "Paweł Bartoszek",
        "party": "td",
        "votes": 56812,
        "share": 33.78
      },
      {
        "name": "Artur Stanisław Burak",
        "party": "konf",
        "votes": 21419,
        "share": 12.73
      }
    ]
  },
  {
    "id": 55,
    "name": "dębicki, kolbuszowski, mielecki (+2)",
    "counties": "dębicki, kolbuszowski, mielecki, ropczycko-sędziszowski, strzyżowski",
    "voivodeship": "podkarpackie",
    "sejmDistrictId": 23,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 355776,
    "validVotes2023": 242443,
    "turnout2023": 68.1,
    "sejmShares2023": {
      "ko": 14.09,
      "pis": 56.88,
      "td": 11.38,
      "nl": 4.08,
      "konf": 9.63,
      "inne": 3.94
    },
    "winner2023": {
      "name": "Zdzisław Stanisław Pupa",
      "party": "pis",
      "bloc": "pis",
      "votes": 139782,
      "share": 57.66,
      "marginVotes": 77295,
      "marginPp": 31.89,
      "runnerUp": "Marek Jan Paprocki",
      "runnerUpParty": "nl",
      "runnerUpShare": 25.77
    },
    "candidates2023": [
      {
        "name": "Zdzisław Stanisław Pupa",
        "party": "pis",
        "votes": 139782,
        "share": 57.66
      },
      {
        "name": "Marek Jan Paprocki",
        "party": "nl",
        "votes": 62487,
        "share": 25.77
      },
      {
        "name": "Jacek Tomasz Ćwięka",
        "party": "konf",
        "votes": 40174,
        "share": 16.57
      }
    ]
  },
  {
    "id": 56,
    "name": "łańcucki, rzeszowski, Rzeszów",
    "counties": "łańcucki, rzeszowski, Rzeszów",
    "voivodeship": "podkarpackie",
    "sejmDistrictId": 23,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 345163,
    "validVotes2023": 258466,
    "turnout2023": 74.9,
    "sejmShares2023": {
      "ko": 21.56,
      "pis": 44.67,
      "td": 13.17,
      "nl": 6.06,
      "konf": 9.9,
      "inne": 4.63
    },
    "winner2023": {
      "name": "Józef Jodłowski",
      "party": "pis",
      "bloc": "pis",
      "votes": 109935,
      "share": 42.53,
      "marginVotes": 26892,
      "marginPp": 10.4,
      "runnerUp": "Jolanta Barbara Kaźmierczak",
      "runnerUpParty": "ko",
      "runnerUpShare": 32.13
    },
    "candidates2023": [
      {
        "name": "Józef Jodłowski",
        "party": "pis",
        "votes": 109935,
        "share": 42.53
      },
      {
        "name": "Jolanta Barbara Kaźmierczak",
        "party": "ko",
        "votes": 83043,
        "share": 32.13
      },
      {
        "name": "Krzysztof Gutkowski",
        "party": "niez",
        "votes": 33414,
        "share": 12.93
      },
      {
        "name": "Krzysztof Mazur",
        "party": "konf",
        "votes": 32074,
        "share": 12.41
      }
    ]
  },
  {
    "id": 57,
    "name": "brzozowski, jasielski, krośnieński (+1)",
    "counties": "brzozowski, jasielski, krośnieński, Krosno",
    "voivodeship": "podkarpackie",
    "sejmDistrictId": 22,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 258135,
    "validVotes2023": 174165,
    "turnout2023": 67.5,
    "sejmShares2023": {
      "ko": 15.09,
      "pis": 56.89,
      "td": 12.76,
      "nl": 4.17,
      "konf": 8.61,
      "inne": 2.48
    },
    "winner2023": {
      "name": "Alicja Maria Zając",
      "party": "pis",
      "bloc": "pis",
      "votes": 98783,
      "share": 56.72,
      "marginVotes": 61193,
      "marginPp": 35.14,
      "runnerUp": "Stanisław Michał Szałajko",
      "runnerUpParty": "nl",
      "runnerUpShare": 21.58
    },
    "candidates2023": [
      {
        "name": "Alicja Maria Zając",
        "party": "pis",
        "votes": 98783,
        "share": 56.72
      },
      {
        "name": "Stanisław Michał Szałajko",
        "party": "nl",
        "votes": 37590,
        "share": 21.58
      },
      {
        "name": "Janusz Serwiński",
        "party": "konf",
        "votes": 20172,
        "share": 11.58
      },
      {
        "name": "Tomasz Grzegorz Legeny",
        "party": "bs",
        "votes": 17620,
        "share": 10.12
      }
    ]
  },
  {
    "id": 58,
    "name": "bieszczadzki, jarosławski, lubaczowski (+5)",
    "counties": "bieszczadzki, jarosławski, lubaczowski, przemyski, przeworski, sanocki, leski, Przemyśl",
    "voivodeship": "podkarpackie",
    "sejmDistrictId": 22,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 404599,
    "validVotes2023": 267589,
    "turnout2023": 66.1,
    "sejmShares2023": {
      "ko": 16.35,
      "pis": 53.27,
      "td": 14.46,
      "nl": 4.66,
      "konf": 8.62,
      "inne": 2.64
    },
    "winner2023": {
      "name": "Mieczysław Józef Golba",
      "party": "pis",
      "bloc": "pis",
      "votes": 131649,
      "share": 49.2,
      "marginVotes": 66615,
      "marginPp": 24.9,
      "runnerUp": "Adam Woś",
      "runnerUpParty": "ko",
      "runnerUpShare": 24.3
    },
    "candidates2023": [
      {
        "name": "Mieczysław Józef Golba",
        "party": "pis",
        "votes": 131649,
        "share": 49.2
      },
      {
        "name": "Adam Woś",
        "party": "ko",
        "votes": 65034,
        "share": 24.3
      },
      {
        "name": "Włodzimierz Bodnar",
        "party": "bs",
        "votes": 42343,
        "share": 15.82
      },
      {
        "name": "Dariusz Piotr Lasek",
        "party": "konf",
        "votes": 23475,
        "share": 8.77
      },
      {
        "name": "Maria Halina Drapak",
        "party": "niez",
        "votes": 5088,
        "share": 1.9
      }
    ]
  },
  {
    "id": 59,
    "name": "augustowski, grajewski, kolneński (+7)",
    "counties": "augustowski, grajewski, kolneński, łomżyński, moniecki, sejneński, suwalski, zambrowski, Łomża, Suwałki",
    "voivodeship": "podlaskie",
    "sejmDistrictId": 24,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 345676,
    "validVotes2023": 225526,
    "turnout2023": 65.2,
    "sejmShares2023": {
      "ko": 17.4,
      "pis": 48.63,
      "td": 16.75,
      "nl": 4.03,
      "konf": 9.58,
      "inne": 3.61
    },
    "winner2023": {
      "name": "Marek Adam Komorowski",
      "party": "pis",
      "bloc": "pis",
      "votes": 108827,
      "share": 48.25,
      "marginVotes": 22128,
      "marginPp": 9.81,
      "runnerUp": "Cezary Cieślukowski",
      "runnerUpParty": "td",
      "runnerUpShare": 38.44
    },
    "candidates2023": [
      {
        "name": "Marek Adam Komorowski",
        "party": "pis",
        "votes": 108827,
        "share": 48.25
      },
      {
        "name": "Cezary Cieślukowski",
        "party": "td",
        "votes": 86699,
        "share": 38.44
      },
      {
        "name": "Adam Kiełczewski",
        "party": "konf",
        "votes": 30000,
        "share": 13.3
      }
    ]
  },
  {
    "id": 60,
    "name": "białostocki, sokólski, Białystok",
    "counties": "białostocki, sokólski, Białystok",
    "voivodeship": "podlaskie",
    "sejmDistrictId": 24,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 383410,
    "validVotes2023": 281411,
    "turnout2023": 73.4,
    "sejmShares2023": {
      "ko": 24.23,
      "pis": 36.43,
      "td": 20.82,
      "nl": 5.53,
      "konf": 9.9,
      "inne": 3.08
    },
    "winner2023": {
      "name": "Maciej Zenon Żywno",
      "party": "td",
      "bloc": "pakt",
      "votes": 139531,
      "share": 49.58,
      "marginVotes": 33393,
      "marginPp": 11.86,
      "runnerUp": "Mariusz Krzysztof Gromko",
      "runnerUpParty": "pis",
      "runnerUpShare": 37.72
    },
    "candidates2023": [
      {
        "name": "Maciej Zenon Żywno",
        "party": "td",
        "votes": 139531,
        "share": 49.58
      },
      {
        "name": "Mariusz Krzysztof Gromko",
        "party": "pis",
        "votes": 106138,
        "share": 37.72
      },
      {
        "name": "Zbigniew Cezary Kasperczuk",
        "party": "konf",
        "votes": 35742,
        "share": 12.7
      }
    ]
  },
  {
    "id": 61,
    "name": "bielski, hajnowski, siemiatycki (+1)",
    "counties": "bielski, hajnowski, siemiatycki, wysokomazowiecki",
    "voivodeship": "podlaskie",
    "sejmDistrictId": 24,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 152008,
    "validVotes2023": 99999,
    "turnout2023": 65.8,
    "sejmShares2023": {
      "ko": 19.03,
      "pis": 45.15,
      "td": 18.09,
      "nl": 4.69,
      "konf": 9.97,
      "inne": 3.07
    },
    "winner2023": {
      "name": "Anna Bogucka",
      "party": "pis",
      "bloc": "pis",
      "votes": 46935,
      "share": 46.94,
      "marginVotes": 7955,
      "marginPp": 7.96,
      "runnerUp": "Sławomir Jerzy Snarski",
      "runnerUpParty": "ko",
      "runnerUpShare": 38.98
    },
    "candidates2023": [
      {
        "name": "Anna Bogucka",
        "party": "pis",
        "votes": 46935,
        "share": 46.94
      },
      {
        "name": "Sławomir Jerzy Snarski",
        "party": "ko",
        "votes": 38980,
        "share": 38.98
      },
      {
        "name": "Bartosz Malewski",
        "party": "konf",
        "votes": 14084,
        "share": 14.08
      }
    ]
  },
  {
    "id": 62,
    "name": "lęborski, słupski, wejherowski (+1)",
    "counties": "lęborski, słupski, wejherowski, Słupsk",
    "voivodeship": "pomorskie",
    "sejmDistrictId": 26,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 345170,
    "validVotes2023": 248348,
    "turnout2023": 71.9,
    "sejmShares2023": {
      "ko": 39.0,
      "pis": 28.82,
      "td": 13.15,
      "nl": 8.15,
      "konf": 7.4,
      "inne": 3.48
    },
    "winner2023": {
      "name": "Kazimierz Mariusz Kleina",
      "party": "ko",
      "bloc": "pakt",
      "votes": 143653,
      "share": 57.84,
      "marginVotes": 71055,
      "marginPp": 28.61,
      "runnerUp": "Samanta Maria Nowińska",
      "runnerUpParty": "pis",
      "runnerUpShare": 29.23
    },
    "candidates2023": [
      {
        "name": "Kazimierz Mariusz Kleina",
        "party": "ko",
        "votes": 143653,
        "share": 57.84
      },
      {
        "name": "Samanta Maria Nowińska",
        "party": "pis",
        "votes": 72598,
        "share": 29.23
      },
      {
        "name": "Krzysztof Paweł Kropidłowski",
        "party": "konf",
        "votes": 32097,
        "share": 12.92
      }
    ]
  },
  {
    "id": 63,
    "name": "bytowski, chojnicki, człuchowski (+2)",
    "counties": "bytowski, chojnicki, człuchowski, kartuski, kościerski",
    "voivodeship": "pomorskie",
    "sejmDistrictId": 26,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 329249,
    "validVotes2023": 233714,
    "turnout2023": 71.0,
    "sejmShares2023": {
      "ko": 31.25,
      "pis": 35.44,
      "td": 13.65,
      "nl": 6.92,
      "konf": 8.03,
      "inne": 4.7
    },
    "winner2023": {
      "name": "Anna Górska",
      "party": "nl",
      "bloc": "pakt",
      "votes": 89216,
      "share": 38.17,
      "marginVotes": 9258,
      "marginPp": 3.96,
      "runnerUp": "Dariusz Drelich",
      "runnerUpParty": "pis",
      "runnerUpShare": 34.21
    },
    "candidates2023": [
      {
        "name": "Anna Górska",
        "party": "nl",
        "votes": 89216,
        "share": 38.17
      },
      {
        "name": "Dariusz Drelich",
        "party": "pis",
        "votes": 79958,
        "share": 34.21
      },
      {
        "name": "Sławomir Łukasz Butza",
        "party": "konf",
        "votes": 32448,
        "share": 13.88
      },
      {
        "name": "Dariusz Franciszek Męczykowski",
        "party": "niez",
        "votes": 32092,
        "share": 13.73
      }
    ]
  },
  {
    "id": 64,
    "name": "pucki, Gdynia",
    "counties": "pucki, Gdynia",
    "voivodeship": "pomorskie",
    "sejmDistrictId": 26,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 251519,
    "validVotes2023": 194287,
    "turnout2023": 77.2,
    "sejmShares2023": {
      "ko": 44.42,
      "pis": 22.46,
      "td": 14.06,
      "nl": 10.22,
      "konf": 5.98,
      "inne": 2.86
    },
    "winner2023": {
      "name": "Sławomir Piotr Rybicki",
      "party": "ko",
      "bloc": "pakt",
      "votes": 142131,
      "share": 73.16,
      "marginVotes": 89975,
      "marginPp": 46.32,
      "runnerUp": "Danuta Jadwiga Białooka-Kostenecka",
      "runnerUpParty": "pis",
      "runnerUpShare": 26.84
    },
    "candidates2023": [
      {
        "name": "Sławomir Piotr Rybicki",
        "party": "ko",
        "votes": 142131,
        "share": 73.16
      },
      {
        "name": "Danuta Jadwiga Białooka-Kostenecka",
        "party": "pis",
        "votes": 52156,
        "share": 26.84
      }
    ]
  },
  {
    "id": 65,
    "name": "Gdańsk, Sopot",
    "counties": "Gdańsk, Sopot",
    "voivodeship": "pomorskie",
    "sejmDistrictId": 25,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 397552,
    "validVotes2023": 318336,
    "turnout2023": 80.1,
    "sejmShares2023": {
      "ko": 47.17,
      "pis": 20.04,
      "td": 14.16,
      "nl": 10.88,
      "konf": 5.55,
      "inne": 2.21
    },
    "winner2023": {
      "name": "Bogdan Michał Borusewicz",
      "party": "ko",
      "bloc": "pakt",
      "votes": 223227,
      "share": 70.12,
      "marginVotes": 155404,
      "marginPp": 48.81,
      "runnerUp": "Hubert Grzegorczyk",
      "runnerUpParty": "pis",
      "runnerUpShare": 21.31
    },
    "candidates2023": [
      {
        "name": "Bogdan Michał Borusewicz",
        "party": "ko",
        "votes": 223227,
        "share": 70.12
      },
      {
        "name": "Hubert Grzegorczyk",
        "party": "pis",
        "votes": 67823,
        "share": 21.31
      },
      {
        "name": "Artur Szostak",
        "party": "niez",
        "votes": 27286,
        "share": 8.57
      }
    ]
  },
  {
    "id": 66,
    "name": "gdański, starogardzki, tczewski",
    "counties": "gdański, starogardzki, tczewski",
    "voivodeship": "pomorskie",
    "sejmDistrictId": 25,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 266252,
    "validVotes2023": 184072,
    "turnout2023": 69.1,
    "sejmShares2023": {
      "ko": 35.71,
      "pis": 30.72,
      "td": 15.88,
      "nl": 7.08,
      "konf": 7.17,
      "inne": 3.44
    },
    "winner2023": {
      "name": "Ryszard Jan Świlski",
      "party": "ko",
      "bloc": "pakt",
      "votes": 104759,
      "share": 56.91,
      "marginVotes": 55964,
      "marginPp": 30.4,
      "runnerUp": "Andrzej Sławomir Kobylarz",
      "runnerUpParty": "niez",
      "runnerUpShare": 26.51
    },
    "candidates2023": [
      {
        "name": "Ryszard Jan Świlski",
        "party": "ko",
        "votes": 104759,
        "share": 56.91
      },
      {
        "name": "Andrzej Sławomir Kobylarz",
        "party": "niez",
        "votes": 48795,
        "share": 26.51
      },
      {
        "name": "Dominik Mazur",
        "party": "konf",
        "votes": 30518,
        "share": 16.58
      }
    ]
  },
  {
    "id": 67,
    "name": "kwidzyński, malborski, nowodworski (+1)",
    "counties": "kwidzyński, malborski, nowodworski, sztumski",
    "voivodeship": "pomorskie",
    "sejmDistrictId": 25,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 163347,
    "validVotes2023": 106840,
    "turnout2023": 65.4,
    "sejmShares2023": {
      "ko": 35.88,
      "pis": 30.97,
      "td": 14.23,
      "nl": 9.1,
      "konf": 6.64,
      "inne": 3.19
    },
    "winner2023": {
      "name": "Leszek Czarnobaj",
      "party": "ko",
      "bloc": "pakt",
      "votes": 56152,
      "share": 52.56,
      "marginVotes": 23628,
      "marginPp": 22.12,
      "runnerUp": "Natalia Nitek-Płażyńska",
      "runnerUpParty": "pis",
      "runnerUpShare": 30.44
    },
    "candidates2023": [
      {
        "name": "Leszek Czarnobaj",
        "party": "ko",
        "votes": 56152,
        "share": 52.56
      },
      {
        "name": "Natalia Nitek-Płażyńska",
        "party": "pis",
        "votes": 32524,
        "share": 30.44
      },
      {
        "name": "Paweł Piotr Szajda",
        "party": "bs",
        "votes": 9093,
        "share": 8.51
      },
      {
        "name": "Łukasz Kazimierz Kulecki",
        "party": "konf",
        "votes": 9071,
        "share": 8.49
      }
    ]
  },
  {
    "id": 68,
    "name": "częstochowski, kłobucki, lubliniecki (+1)",
    "counties": "częstochowski, kłobucki, lubliniecki, myszkowski",
    "voivodeship": "śląskie",
    "sejmDistrictId": 28,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 284914,
    "validVotes2023": 203324,
    "turnout2023": 71.4,
    "sejmShares2023": {
      "ko": 25.08,
      "pis": 39.62,
      "td": 16.62,
      "nl": 7.65,
      "konf": 6.95,
      "inne": 4.08
    },
    "winner2023": {
      "name": "Ryszard Bogdan Majer",
      "party": "pis",
      "bloc": "pis",
      "votes": 73331,
      "share": 36.07,
      "marginVotes": 14026,
      "marginPp": 6.9,
      "runnerUp": "Krzysztof Smela",
      "runnerUpParty": "td",
      "runnerUpShare": 29.17
    },
    "candidates2023": [
      {
        "name": "Ryszard Bogdan Majer",
        "party": "pis",
        "votes": 73331,
        "share": 36.07
      },
      {
        "name": "Krzysztof Smela",
        "party": "td",
        "votes": 59305,
        "share": 29.17
      },
      {
        "name": "Jarosław Wacław Lasecki",
        "party": "niez",
        "votes": 38551,
        "share": 18.96
      },
      {
        "name": "Monika Fajer",
        "party": "konf",
        "votes": 20529,
        "share": 10.1
      },
      {
        "name": "Mariusz Michał Spiechowicz",
        "party": "bs",
        "votes": 11608,
        "share": 5.71
      }
    ]
  },
  {
    "id": 69,
    "name": "Częstochowa",
    "counties": "Częstochowa",
    "voivodeship": "śląskie",
    "sejmDistrictId": 28,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 160015,
    "validVotes2023": 121307,
    "turnout2023": 75.8,
    "sejmShares2023": {
      "ko": 35.84,
      "pis": 30.9,
      "td": 11.57,
      "nl": 12.35,
      "konf": 5.91,
      "inne": 3.43
    },
    "winner2023": {
      "name": "Wojciech Jan Konieczny",
      "party": "nl",
      "bloc": "pakt",
      "votes": 59980,
      "share": 49.44,
      "marginVotes": 23114,
      "marginPp": 19.05,
      "runnerUp": "Monika Sylwia Pohorecka",
      "runnerUpParty": "pis",
      "runnerUpShare": 30.39
    },
    "candidates2023": [
      {
        "name": "Wojciech Jan Konieczny",
        "party": "nl",
        "votes": 59980,
        "share": 49.44
      },
      {
        "name": "Monika Sylwia Pohorecka",
        "party": "pis",
        "votes": 36866,
        "share": 30.39
      },
      {
        "name": "Marcin Maranda",
        "party": "bs",
        "votes": 13055,
        "share": 10.76
      },
      {
        "name": "Małgorzata Beata Bieńkowska",
        "party": "konf",
        "votes": 11406,
        "share": 9.4
      }
    ]
  },
  {
    "id": 70,
    "name": "gliwicki, tarnogórski, Gliwice",
    "counties": "gliwicki, tarnogórski, Gliwice",
    "voivodeship": "śląskie",
    "sejmDistrictId": 29,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 322459,
    "validVotes2023": 232070,
    "turnout2023": 72.0,
    "sejmShares2023": {
      "ko": 36.29,
      "pis": 29.92,
      "td": 13.9,
      "nl": 8.57,
      "konf": 6.85,
      "inne": 4.47
    },
    "winner2023": {
      "name": "Zygmunt Mieczysław Frankiewicz",
      "party": "niez",
      "bloc": "pakt",
      "votes": 157302,
      "share": 67.78,
      "marginVotes": 82534,
      "marginPp": 35.56,
      "runnerUp": "Łukasz Chmielewski",
      "runnerUpParty": "pis",
      "runnerUpShare": 32.22
    },
    "candidates2023": [
      {
        "name": "Zygmunt Mieczysław Frankiewicz",
        "party": "niez",
        "votes": 157302,
        "share": 67.78
      },
      {
        "name": "Łukasz Chmielewski",
        "party": "pis",
        "votes": 74768,
        "share": 32.22
      }
    ]
  },
  {
    "id": 71,
    "name": "Bytom, Zabrze",
    "counties": "Bytom, Zabrze",
    "voivodeship": "śląskie",
    "sejmDistrictId": 29,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 227650,
    "validVotes2023": 142085,
    "turnout2023": 62.4,
    "sejmShares2023": {
      "ko": 35.71,
      "pis": 30.52,
      "td": 12.45,
      "nl": 10.22,
      "konf": 7.12,
      "inne": 3.98
    },
    "winner2023": {
      "name": "Halina Maria Bieda",
      "party": "ko",
      "bloc": "pakt",
      "votes": 81986,
      "share": 57.7,
      "marginVotes": 39939,
      "marginPp": 28.11,
      "runnerUp": "Mariusz Kazimierz Wójtowicz",
      "runnerUpParty": "niez",
      "runnerUpShare": 29.59
    },
    "candidates2023": [
      {
        "name": "Halina Maria Bieda",
        "party": "ko",
        "votes": 81986,
        "share": 57.7
      },
      {
        "name": "Mariusz Kazimierz Wójtowicz",
        "party": "niez",
        "votes": 42047,
        "share": 29.59
      },
      {
        "name": "Stanisław Tymiński",
        "party": "niez",
        "votes": 18052,
        "share": 12.71
      }
    ]
  },
  {
    "id": 72,
    "name": "raciborski, wodzisławski, Jastrzębie-Zdrój (+1)",
    "counties": "raciborski, wodzisławski, Jastrzębie-Zdrój, Żory",
    "voivodeship": "śląskie",
    "sejmDistrictId": 30,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 302823,
    "validVotes2023": 204645,
    "turnout2023": 67.6,
    "sejmShares2023": {
      "ko": 29.53,
      "pis": 39.5,
      "td": 11.6,
      "nl": 6.77,
      "konf": 7.9,
      "inne": 4.7
    },
    "winner2023": {
      "name": "Henryk Piotr Siedlaczek",
      "party": "ko",
      "bloc": "pakt",
      "votes": 80430,
      "share": 39.3,
      "marginVotes": 2836,
      "marginPp": 1.38,
      "runnerUp": "Ewa Maria Gawęda",
      "runnerUpParty": "bs",
      "runnerUpShare": 37.92
    },
    "candidates2023": [
      {
        "name": "Henryk Piotr Siedlaczek",
        "party": "ko",
        "votes": 80430,
        "share": 39.3
      },
      {
        "name": "Ewa Maria Gawęda",
        "party": "bs",
        "votes": 77594,
        "share": 37.92
      },
      {
        "name": "Konrad Karol Makarewicz",
        "party": "konf",
        "votes": 24640,
        "share": 12.04
      },
      {
        "name": "Adam Ferdynand Pustelnik",
        "party": "niez",
        "votes": 21981,
        "share": 10.74
      }
    ]
  },
  {
    "id": 73,
    "name": "mikołowski, rybnicki, Rybnik",
    "counties": "mikołowski, rybnicki, Rybnik",
    "voivodeship": "śląskie",
    "sejmDistrictId": 30,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 231021,
    "validVotes2023": 170629,
    "turnout2023": 73.9,
    "sejmShares2023": {
      "ko": 30.53,
      "pis": 36.29,
      "td": 13.51,
      "nl": 6.93,
      "konf": 8.12,
      "inne": 4.62
    },
    "winner2023": {
      "name": "Piotr Paweł Masłowski",
      "party": "td",
      "bloc": "pakt",
      "votes": 69713,
      "share": 40.86,
      "marginVotes": 7524,
      "marginPp": 4.41,
      "runnerUp": "Wojciech Piotr Piecha",
      "runnerUpParty": "pis",
      "runnerUpShare": 36.45
    },
    "candidates2023": [
      {
        "name": "Piotr Paweł Masłowski",
        "party": "td",
        "votes": 69713,
        "share": 40.86
      },
      {
        "name": "Wojciech Piotr Piecha",
        "party": "pis",
        "votes": 62189,
        "share": 36.45
      },
      {
        "name": "Andrzej Ryszard Fojcik",
        "party": "konf",
        "votes": 22264,
        "share": 13.05
      },
      {
        "name": "Mirosław Jan Małek",
        "party": "niez",
        "votes": 16463,
        "share": 9.65
      }
    ]
  },
  {
    "id": 74,
    "name": "Chorzów, Piekary Śląskie, Ruda Śląska (+2)",
    "counties": "Chorzów, Piekary Śląskie, Ruda Śląska, Siemianowice Śląskie, Świętochłowice",
    "voivodeship": "śląskie",
    "sejmDistrictId": 31,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 295278,
    "validVotes2023": 210436,
    "turnout2023": 71.3,
    "sejmShares2023": {
      "ko": 36.72,
      "pis": 31.89,
      "td": 12.77,
      "nl": 7.69,
      "konf": 6.61,
      "inne": 4.32
    },
    "winner2023": {
      "name": "Gabriela Anna Morawska-Stanecka",
      "party": "ko",
      "bloc": "pakt",
      "votes": 100480,
      "share": 47.75,
      "marginVotes": 37378,
      "marginPp": 17.76,
      "runnerUp": "Danuta Elżbieta Sobczyk",
      "runnerUpParty": "pis",
      "runnerUpShare": 29.99
    },
    "candidates2023": [
      {
        "name": "Gabriela Anna Morawska-Stanecka",
        "party": "ko",
        "votes": 100480,
        "share": 47.75
      },
      {
        "name": "Danuta Elżbieta Sobczyk",
        "party": "pis",
        "votes": 63102,
        "share": 29.99
      },
      {
        "name": "Leon Swaczyna",
        "party": "niez",
        "votes": 28293,
        "share": 13.44
      },
      {
        "name": "Piotr Roman Beck",
        "party": "konf",
        "votes": 18561,
        "share": 8.82
      }
    ]
  },
  {
    "id": 75,
    "name": "bieruńsko-lędziński, Mysłowice, Tychy",
    "counties": "bieruńsko-lędziński, Mysłowice, Tychy",
    "voivodeship": "śląskie",
    "sejmDistrictId": 31,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 189531,
    "validVotes2023": 143213,
    "turnout2023": 75.6,
    "sejmShares2023": {
      "ko": 31.28,
      "pis": 35.05,
      "td": 14.62,
      "nl": 7.61,
      "konf": 7.47,
      "inne": 3.97
    },
    "winner2023": {
      "name": "Andrzej Józef Dziuba",
      "party": "niez",
      "bloc": "pakt",
      "votes": 81134,
      "share": 56.65,
      "marginVotes": 35248,
      "marginPp": 24.61,
      "runnerUp": "Piotr Franciszek Czarnynoga",
      "runnerUpParty": "pis",
      "runnerUpShare": 32.04
    },
    "candidates2023": [
      {
        "name": "Andrzej Józef Dziuba",
        "party": "niez",
        "votes": 81134,
        "share": 56.65
      },
      {
        "name": "Piotr Franciszek Czarnynoga",
        "party": "pis",
        "votes": 45886,
        "share": 32.04
      },
      {
        "name": "Mateusz Zbigniew Ożóg",
        "party": "konf",
        "votes": 16193,
        "share": 11.31
      }
    ]
  },
  {
    "id": 76,
    "name": "będziński, zawierciański, Dąbrowa Górnicza",
    "counties": "będziński, zawierciański, Dąbrowa Górnicza",
    "voivodeship": "śląskie",
    "sejmDistrictId": 32,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 291875,
    "validVotes2023": 217086,
    "turnout2023": 74.4,
    "sejmShares2023": {
      "ko": 29.75,
      "pis": 30.82,
      "td": 10.22,
      "nl": 20.42,
      "konf": 5.88,
      "inne": 2.92
    },
    "winner2023": {
      "name": "Beata Maria Małecka-Libera",
      "party": "ko",
      "bloc": "pakt",
      "votes": 113692,
      "share": 52.37,
      "marginVotes": 45806,
      "marginPp": 21.1,
      "runnerUp": "Arkadiusz Jakub Grabowski",
      "runnerUpParty": "pis",
      "runnerUpShare": 31.27
    },
    "candidates2023": [
      {
        "name": "Beata Maria Małecka-Libera",
        "party": "ko",
        "votes": 113692,
        "share": 52.37
      },
      {
        "name": "Arkadiusz Jakub Grabowski",
        "party": "pis",
        "votes": 67886,
        "share": 31.27
      },
      {
        "name": "Tomasz Szotowski",
        "party": "bs",
        "votes": 18054,
        "share": 8.32
      },
      {
        "name": "Krystian Zbigniew Żelazny",
        "party": "konf",
        "votes": 17454,
        "share": 8.04
      }
    ]
  },
  {
    "id": 77,
    "name": "Jaworzno, Sosnowiec",
    "counties": "Jaworzno, Sosnowiec",
    "voivodeship": "śląskie",
    "sejmDistrictId": 32,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 214244,
    "validVotes2023": 158969,
    "turnout2023": 74.2,
    "sejmShares2023": {
      "ko": 31.05,
      "pis": 28.26,
      "td": 9.34,
      "nl": 23.21,
      "konf": 5.44,
      "inne": 2.7
    },
    "winner2023": {
      "name": "Joanna Sekuła",
      "party": "ko",
      "bloc": "pakt",
      "votes": 87687,
      "share": 55.16,
      "marginVotes": 40036,
      "marginPp": 25.18,
      "runnerUp": "Jacek Piotr Dudek",
      "runnerUpParty": "pis",
      "runnerUpShare": 29.98
    },
    "candidates2023": [
      {
        "name": "Joanna Sekuła",
        "party": "ko",
        "votes": 87687,
        "share": 55.16
      },
      {
        "name": "Jacek Piotr Dudek",
        "party": "pis",
        "votes": 47651,
        "share": 29.98
      },
      {
        "name": "Piotr Hałasik",
        "party": "bs",
        "votes": 23631,
        "share": 14.87
      }
    ]
  },
  {
    "id": 78,
    "name": "bielski, pszczyński, Bielsko-Biała",
    "counties": "bielski, pszczyński, Bielsko-Biała",
    "voivodeship": "śląskie",
    "sejmDistrictId": 27,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 334341,
    "validVotes2023": 258067,
    "turnout2023": 77.2,
    "sejmShares2023": {
      "ko": 30.72,
      "pis": 34.75,
      "td": 14.49,
      "nl": 7.83,
      "konf": 7.85,
      "inne": 4.36
    },
    "winner2023": {
      "name": "Agnieszka Aleksandra Gorgoń-Komor",
      "party": "ko",
      "bloc": "pakt",
      "votes": 127604,
      "share": 49.45,
      "marginVotes": 36513,
      "marginPp": 14.15,
      "runnerUp": "Jan Stanisław Chrząszcz",
      "runnerUpParty": "pis",
      "runnerUpShare": 35.3
    },
    "candidates2023": [
      {
        "name": "Agnieszka Aleksandra Gorgoń-Komor",
        "party": "ko",
        "votes": 127604,
        "share": 49.45
      },
      {
        "name": "Jan Stanisław Chrząszcz",
        "party": "pis",
        "votes": 91091,
        "share": 35.3
      },
      {
        "name": "Cezary Józef Czapiga",
        "party": "konf",
        "votes": 28960,
        "share": 11.22
      },
      {
        "name": "Monika Ewa Socha-Czyż",
        "party": "niez",
        "votes": 10412,
        "share": 4.03
      }
    ]
  },
  {
    "id": 79,
    "name": "cieszyński, żywiecki",
    "counties": "cieszyński, żywiecki",
    "voivodeship": "śląskie",
    "sejmDistrictId": 27,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 252862,
    "validVotes2023": 185099,
    "turnout2023": 73.2,
    "sejmShares2023": {
      "ko": 25.8,
      "pis": 39.46,
      "td": 14.62,
      "nl": 7.69,
      "konf": 7.83,
      "inne": 4.6
    },
    "winner2023": {
      "name": "Andrzej Jerzy Kalata",
      "party": "pis",
      "bloc": "pis",
      "votes": 73276,
      "share": 39.59,
      "marginVotes": 9827,
      "marginPp": 5.31,
      "runnerUp": "Konrad Krzysztof Gołota",
      "runnerUpParty": "nl",
      "runnerUpShare": 34.28
    },
    "candidates2023": [
      {
        "name": "Andrzej Jerzy Kalata",
        "party": "pis",
        "votes": 73276,
        "share": 39.59
      },
      {
        "name": "Konrad Krzysztof Gołota",
        "party": "nl",
        "votes": 63449,
        "share": 34.28
      },
      {
        "name": "Beata Maria Macura",
        "party": "bs",
        "votes": 24620,
        "share": 13.3
      },
      {
        "name": "Daniel Krystian Flaka",
        "party": "konf",
        "votes": 23754,
        "share": 12.83
      }
    ]
  },
  {
    "id": 80,
    "name": "Katowice",
    "counties": "Katowice",
    "voivodeship": "śląskie",
    "sejmDistrictId": 31,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 218075,
    "validVotes2023": 167133,
    "turnout2023": 76.6,
    "sejmShares2023": {
      "ko": 41.58,
      "pis": 26.06,
      "td": 12.75,
      "nl": 10.14,
      "konf": 6.14,
      "inne": 3.33
    },
    "winner2023": {
      "name": "Maciej Kamil Kopiec",
      "party": "nl",
      "bloc": "pakt",
      "votes": 86070,
      "share": 51.5,
      "marginVotes": 40650,
      "marginPp": 24.32,
      "runnerUp": "Leszek Marian Piechota",
      "runnerUpParty": "pis",
      "runnerUpShare": 27.18
    },
    "candidates2023": [
      {
        "name": "Maciej Kamil Kopiec",
        "party": "nl",
        "votes": 86070,
        "share": 51.5
      },
      {
        "name": "Leszek Marian Piechota",
        "party": "pis",
        "votes": 45420,
        "share": 27.18
      },
      {
        "name": "Jerzy Markowski",
        "party": "niez",
        "votes": 35643,
        "share": 21.33
      }
    ]
  },
  {
    "id": 81,
    "name": "buski, jędrzejowski, kazimierski (+4)",
    "counties": "buski, jędrzejowski, kazimierski, konecki, pińczowski, staszowski, włoszczowski",
    "voivodeship": "świętokrzyskie",
    "sejmDistrictId": 33,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 333881,
    "validVotes2023": 225204,
    "turnout2023": 67.5,
    "sejmShares2023": {
      "ko": 15.59,
      "pis": 53.31,
      "td": 14.21,
      "nl": 6.2,
      "konf": 6.36,
      "inne": 4.33
    },
    "winner2023": {
      "name": "Jacek Władysław Włosowicz",
      "party": "pis",
      "bloc": "pis",
      "votes": 110365,
      "share": 49.01,
      "marginVotes": 34072,
      "marginPp": 15.13,
      "runnerUp": "Edmund Andrzej Kaczmarek",
      "runnerUpParty": "td",
      "runnerUpShare": 33.88
    },
    "candidates2023": [
      {
        "name": "Jacek Władysław Włosowicz",
        "party": "pis",
        "votes": 110365,
        "share": 49.01
      },
      {
        "name": "Edmund Andrzej Kaczmarek",
        "party": "td",
        "votes": 76293,
        "share": 33.88
      },
      {
        "name": "Sławomir Aleksander Szarek",
        "party": "konf",
        "votes": 18929,
        "share": 8.41
      },
      {
        "name": "Jakub Kosiń",
        "party": "bs",
        "votes": 15701,
        "share": 6.97
      },
      {
        "name": "Jerzy Mieczysław Kułaga",
        "party": "niez",
        "votes": 3916,
        "share": 1.74
      }
    ]
  },
  {
    "id": 82,
    "name": "opatowski, ostrowiecki, sandomierski (+2)",
    "counties": "opatowski, ostrowiecki, sandomierski, skarżyski, starachowicki",
    "voivodeship": "świętokrzyskie",
    "sejmDistrictId": 33,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 302955,
    "validVotes2023": 204601,
    "turnout2023": 67.5,
    "sejmShares2023": {
      "ko": 22.4,
      "pis": 45.72,
      "td": 14.72,
      "nl": 6.71,
      "konf": 6.47,
      "inne": 3.97
    },
    "winner2023": {
      "name": "Jarosław Rusiecki",
      "party": "pis",
      "bloc": "pis",
      "votes": 80763,
      "share": 39.47,
      "marginVotes": 20360,
      "marginPp": 9.95,
      "runnerUp": "Piotr Paris Dasios",
      "runnerUpParty": "td",
      "runnerUpShare": 29.52
    },
    "candidates2023": [
      {
        "name": "Jarosław Rusiecki",
        "party": "pis",
        "votes": 80763,
        "share": 39.47
      },
      {
        "name": "Piotr Paris Dasios",
        "party": "td",
        "votes": 60403,
        "share": 29.52
      },
      {
        "name": "Marek Jerzy Materek",
        "party": "niez",
        "votes": 44543,
        "share": 21.77
      },
      {
        "name": "Michał Sokolnicki",
        "party": "konf",
        "votes": 13611,
        "share": 6.65
      },
      {
        "name": "Elżbieta Agnieszka Komosa",
        "party": "niez",
        "votes": 5281,
        "share": 2.58
      }
    ]
  },
  {
    "id": 83,
    "name": "kielecki, Kielce",
    "counties": "kielecki, Kielce",
    "voivodeship": "świętokrzyskie",
    "sejmDistrictId": 33,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 309217,
    "validVotes2023": 228920,
    "turnout2023": 74.0,
    "sejmShares2023": {
      "ko": 24.88,
      "pis": 42.12,
      "td": 12.58,
      "nl": 7.57,
      "konf": 6.82,
      "inne": 6.03
    },
    "winner2023": {
      "name": "Krzysztof Marek Słoń",
      "party": "pis",
      "bloc": "pis",
      "votes": 91662,
      "share": 40.04,
      "marginVotes": 23084,
      "marginPp": 10.08,
      "runnerUp": "Henryk Mieczysław Milcarz",
      "runnerUpParty": "nl",
      "runnerUpShare": 29.96
    },
    "candidates2023": [
      {
        "name": "Krzysztof Marek Słoń",
        "party": "pis",
        "votes": 91662,
        "share": 40.04
      },
      {
        "name": "Henryk Mieczysław Milcarz",
        "party": "nl",
        "votes": 68578,
        "share": 29.96
      },
      {
        "name": "Katarzyna Aleksandra Suchańska",
        "party": "bs",
        "votes": 35484,
        "share": 15.5
      },
      {
        "name": "Andrzej Rak",
        "party": "konf",
        "votes": 15365,
        "share": 6.71
      },
      {
        "name": "Robert Biernacki",
        "party": "pjj",
        "votes": 11784,
        "share": 5.15
      },
      {
        "name": "Marcin Rafał Bugajski",
        "party": "niez",
        "votes": 6047,
        "share": 2.64
      }
    ]
  },
  {
    "id": 84,
    "name": "bartoszycki, braniewski, elbląski (+2)",
    "counties": "bartoszycki, braniewski, elbląski, lidzbarski, Elbląg",
    "voivodeship": "warmińsko-mazurskie",
    "sejmDistrictId": 34,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 229922,
    "validVotes2023": 151040,
    "turnout2023": 65.7,
    "sejmShares2023": {
      "ko": 36.13,
      "pis": 32.91,
      "td": 13.5,
      "nl": 8.62,
      "konf": 5.93,
      "inne": 2.9
    },
    "winner2023": {
      "name": "Jerzy Wcisła",
      "party": "ko",
      "bloc": "pakt",
      "votes": 86158,
      "share": 57.04,
      "marginVotes": 33608,
      "marginPp": 22.25,
      "runnerUp": "Łukasz Szymon Kochan",
      "runnerUpParty": "pis",
      "runnerUpShare": 34.79
    },
    "candidates2023": [
      {
        "name": "Jerzy Wcisła",
        "party": "ko",
        "votes": 86158,
        "share": 57.04
      },
      {
        "name": "Łukasz Szymon Kochan",
        "party": "pis",
        "votes": 52550,
        "share": 34.79
      },
      {
        "name": "Justyna Joanna Masiewicz-Grodź",
        "party": "niez",
        "votes": 12332,
        "share": 8.16
      }
    ]
  },
  {
    "id": 85,
    "name": "działdowski, iławski, nowomiejski (+1)",
    "counties": "działdowski, iławski, nowomiejski, ostródzki",
    "voivodeship": "warmińsko-mazurskie",
    "sejmDistrictId": 34,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 225319,
    "validVotes2023": 149591,
    "turnout2023": 66.4,
    "sejmShares2023": {
      "ko": 27.51,
      "pis": 37.53,
      "td": 17.34,
      "nl": 7.58,
      "konf": 7.17,
      "inne": 2.87
    },
    "winner2023": {
      "name": "Gustaw Marek Brzezin",
      "party": "td",
      "bloc": "pakt",
      "votes": 73391,
      "share": 49.06,
      "marginVotes": 20621,
      "marginPp": 13.78,
      "runnerUp": "Bogusława Orzechowska",
      "runnerUpParty": "pis",
      "runnerUpShare": 35.28
    },
    "candidates2023": [
      {
        "name": "Gustaw Marek Brzezin",
        "party": "td",
        "votes": 73391,
        "share": 49.06
      },
      {
        "name": "Bogusława Orzechowska",
        "party": "pis",
        "votes": 52770,
        "share": 35.28
      },
      {
        "name": "Michał Fiałkowski",
        "party": "konf",
        "votes": 12055,
        "share": 8.06
      },
      {
        "name": "Paweł Dulski",
        "party": "bs",
        "votes": 7322,
        "share": 4.89
      },
      {
        "name": "Tomasz Kiejstut Dąbrowski",
        "party": "niez",
        "votes": 4053,
        "share": 2.71
      }
    ]
  },
  {
    "id": 86,
    "name": "nidzicki, olsztyński, szczycieński (+1)",
    "counties": "nidzicki, olsztyński, szczycieński, Olsztyn",
    "voivodeship": "warmińsko-mazurskie",
    "sejmDistrictId": 35,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 301819,
    "validVotes2023": 214178,
    "turnout2023": 71.0,
    "sejmShares2023": {
      "ko": 34.81,
      "pis": 29.06,
      "td": 16.76,
      "nl": 9.41,
      "konf": 6.86,
      "inne": 3.1
    },
    "winner2023": {
      "name": "Ewa Monika Kaliszuk",
      "party": "ko",
      "bloc": "pakt",
      "votes": 93766,
      "share": 43.78,
      "marginVotes": 27149,
      "marginPp": 12.68,
      "runnerUp": "Lidia Ewa Staroń",
      "runnerUpParty": "niez",
      "runnerUpShare": 31.1
    },
    "candidates2023": [
      {
        "name": "Ewa Monika Kaliszuk",
        "party": "ko",
        "votes": 93766,
        "share": 43.78
      },
      {
        "name": "Lidia Ewa Staroń",
        "party": "niez",
        "votes": 66617,
        "share": 31.1
      },
      {
        "name": "Zbigniew Purpurowicz",
        "party": "pis",
        "votes": 36131,
        "share": 16.87
      },
      {
        "name": "Janusz Prucnal",
        "party": "konf",
        "votes": 13396,
        "share": 6.25
      },
      {
        "name": "Anna Maria Orzechowska",
        "party": "niez",
        "votes": 4268,
        "share": 1.99
      }
    ]
  },
  {
    "id": 87,
    "name": "ełcki, giżycki, kętrzyński (+5)",
    "counties": "ełcki, giżycki, kętrzyński, mrągowski, olecki, piski, gołdapski, węgorzewski",
    "voivodeship": "warmińsko-mazurskie",
    "sejmDistrictId": 35,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 287505,
    "validVotes2023": 180509,
    "turnout2023": 62.8,
    "sejmShares2023": {
      "ko": 31.01,
      "pis": 36.21,
      "td": 15.34,
      "nl": 6.52,
      "konf": 7.02,
      "inne": 3.89
    },
    "winner2023": {
      "name": "Jolanta Piotrowska",
      "party": "ko",
      "bloc": "pakt",
      "votes": 78072,
      "share": 43.25,
      "marginVotes": 12780,
      "marginPp": 7.08,
      "runnerUp": "Małgorzata Kopiczko",
      "runnerUpParty": "pis",
      "runnerUpShare": 36.17
    },
    "candidates2023": [
      {
        "name": "Jolanta Piotrowska",
        "party": "ko",
        "votes": 78072,
        "share": 43.25
      },
      {
        "name": "Małgorzata Kopiczko",
        "party": "pis",
        "votes": 65292,
        "share": 36.17
      },
      {
        "name": "Artur Zbigniew Zalewski",
        "party": "konf",
        "votes": 20153,
        "share": 11.16
      },
      {
        "name": "Mariola Kobus",
        "party": "bs",
        "votes": 16992,
        "share": 9.41
      }
    ]
  },
  {
    "id": 88,
    "name": "chodzieski, czarnkowsko-trzcianecki, pilski (+2)",
    "counties": "chodzieski, czarnkowsko-trzcianecki, pilski, wągrowiecki, złotowski",
    "voivodeship": "wielkopolskie",
    "sejmDistrictId": 38,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 300427,
    "validVotes2023": 210862,
    "turnout2023": 70.2,
    "sejmShares2023": {
      "ko": 34.41,
      "pis": 29.86,
      "td": 17.23,
      "nl": 7.94,
      "konf": 6.82,
      "inne": 3.75
    },
    "winner2023": {
      "name": "Adam Stanisław Szejnfeld",
      "party": "ko",
      "bloc": "pakt",
      "votes": 105030,
      "share": 49.81,
      "marginVotes": 42045,
      "marginPp": 19.94,
      "runnerUp": "Janusz Kubiak",
      "runnerUpParty": "pis",
      "runnerUpShare": 29.87
    },
    "candidates2023": [
      {
        "name": "Adam Stanisław Szejnfeld",
        "party": "ko",
        "votes": 105030,
        "share": 49.81
      },
      {
        "name": "Janusz Kubiak",
        "party": "pis",
        "votes": 62985,
        "share": 29.87
      },
      {
        "name": "Józef Kołos",
        "party": "konf",
        "votes": 23030,
        "share": 10.92
      },
      {
        "name": "Justyna Agnieszka Przybył",
        "party": "niez",
        "votes": 19817,
        "share": 9.4
      }
    ]
  },
  {
    "id": 89,
    "name": "grodziski, międzychodzki, nowotomyski (+3)",
    "counties": "grodziski, międzychodzki, nowotomyski, obornicki, szamotulski, wolsztyński",
    "voivodeship": "wielkopolskie",
    "sejmDistrictId": 38,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 280864,
    "validVotes2023": 204319,
    "turnout2023": 72.7,
    "sejmShares2023": {
      "ko": 35.35,
      "pis": 28.35,
      "td": 18.12,
      "nl": 7.73,
      "konf": 6.91,
      "inne": 3.55
    },
    "winner2023": {
      "name": "Jan Filip Libicki",
      "party": "td",
      "bloc": "pakt",
      "votes": 119190,
      "share": 58.34,
      "marginVotes": 60870,
      "marginPp": 29.8,
      "runnerUp": "Danuta Maria Nijaka",
      "runnerUpParty": "pis",
      "runnerUpShare": 28.54
    },
    "candidates2023": [
      {
        "name": "Jan Filip Libicki",
        "party": "td",
        "votes": 119190,
        "share": 58.34
      },
      {
        "name": "Danuta Maria Nijaka",
        "party": "pis",
        "votes": 58320,
        "share": 28.54
      },
      {
        "name": "Ryszard Oszmian",
        "party": "konf",
        "votes": 26809,
        "share": 13.12
      }
    ]
  },
  {
    "id": 90,
    "name": "poznański",
    "counties": "poznański",
    "voivodeship": "wielkopolskie",
    "sejmDistrictId": 39,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 314289,
    "validVotes2023": 253997,
    "turnout2023": 80.8,
    "sejmShares2023": {
      "ko": 43.55,
      "pis": 20.8,
      "td": 17.59,
      "nl": 9.96,
      "konf": 6.22,
      "inne": 1.88
    },
    "winner2023": {
      "name": "Waldy Dzikowski",
      "party": "ko",
      "bloc": "pakt",
      "votes": 190681,
      "share": 75.07,
      "marginVotes": 127365,
      "marginPp": 50.14,
      "runnerUp": "Dorota Elżbieta Barełkowska",
      "runnerUpParty": "pis",
      "runnerUpShare": 24.93
    },
    "candidates2023": [
      {
        "name": "Waldy Dzikowski",
        "party": "ko",
        "votes": 190681,
        "share": 75.07
      },
      {
        "name": "Dorota Elżbieta Barełkowska",
        "party": "pis",
        "votes": 63316,
        "share": 24.93
      }
    ]
  },
  {
    "id": 91,
    "name": "Poznań",
    "counties": "Poznań",
    "voivodeship": "wielkopolskie",
    "sejmDistrictId": 39,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 408994,
    "validVotes2023": 328503,
    "turnout2023": 80.3,
    "sejmShares2023": {
      "ko": 44.5,
      "pis": 18.63,
      "td": 15.73,
      "nl": 14.11,
      "konf": 5.66,
      "inne": 1.37
    },
    "winner2023": {
      "name": "Rafał Szymon Grupiński",
      "party": "ko",
      "bloc": "pakt",
      "votes": 255036,
      "share": 77.64,
      "marginVotes": 181569,
      "marginPp": 55.28,
      "runnerUp": "Ewa Anna Jemielity",
      "runnerUpParty": "pis",
      "runnerUpShare": 22.36
    },
    "candidates2023": [
      {
        "name": "Rafał Szymon Grupiński",
        "party": "ko",
        "votes": 255036,
        "share": 77.64
      },
      {
        "name": "Ewa Anna Jemielity",
        "party": "pis",
        "votes": 73467,
        "share": 22.36
      }
    ]
  },
  {
    "id": 92,
    "name": "gnieźnieński, słupecki, średzki (+2)",
    "counties": "gnieźnieński, słupecki, średzki, śremski, wrzesiński",
    "voivodeship": "wielkopolskie",
    "sejmDistrictId": 37,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 305030,
    "validVotes2023": 222580,
    "turnout2023": 73.0,
    "sejmShares2023": {
      "ko": 26.71,
      "pis": 32.41,
      "td": 18.56,
      "nl": 10.87,
      "konf": 7.13,
      "inne": 4.32
    },
    "winner2023": {
      "name": "Grzegorz Fedorowicz",
      "party": "td",
      "bloc": "pakt",
      "votes": 111128,
      "share": 49.93,
      "marginVotes": 38660,
      "marginPp": 17.37,
      "runnerUp": "Krzysztof Jan Ostrowski",
      "runnerUpParty": "pis",
      "runnerUpShare": 32.56
    },
    "candidates2023": [
      {
        "name": "Grzegorz Fedorowicz",
        "party": "td",
        "votes": 111128,
        "share": 49.93
      },
      {
        "name": "Krzysztof Jan Ostrowski",
        "party": "pis",
        "votes": 72468,
        "share": 32.56
      },
      {
        "name": "Michał Aleksander Jurga",
        "party": "konf",
        "votes": 23259,
        "share": 10.45
      },
      {
        "name": "Mirosław Piasecki",
        "party": "niez",
        "votes": 9307,
        "share": 4.18
      },
      {
        "name": "Dawid Krzysztof Przybylski",
        "party": "niez",
        "votes": 6418,
        "share": 2.88
      }
    ]
  },
  {
    "id": 93,
    "name": "kolski, koniński, turecki (+1)",
    "counties": "kolski, koniński, turecki, Konin",
    "voivodeship": "wielkopolskie",
    "sejmDistrictId": 37,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 281345,
    "validVotes2023": 198469,
    "turnout2023": 70.5,
    "sejmShares2023": {
      "ko": 20.95,
      "pis": 45.72,
      "td": 14.47,
      "nl": 7.93,
      "konf": 6.79,
      "inne": 4.15
    },
    "winner2023": {
      "name": "Leszek Ryszard Galemba",
      "party": "pis",
      "bloc": "pis",
      "votes": 87454,
      "share": 44.06,
      "marginVotes": 10018,
      "marginPp": 5.04,
      "runnerUp": "Anna Majda",
      "runnerUpParty": "td",
      "runnerUpShare": 39.02
    },
    "candidates2023": [
      {
        "name": "Leszek Ryszard Galemba",
        "party": "pis",
        "votes": 87454,
        "share": 44.06
      },
      {
        "name": "Anna Majda",
        "party": "td",
        "votes": 77436,
        "share": 39.02
      },
      {
        "name": "Barbara Bilska",
        "party": "konf",
        "votes": 18827,
        "share": 9.49
      },
      {
        "name": "Krystian Piotr Krawczyk",
        "party": "bs",
        "votes": 14752,
        "share": 7.43
      }
    ]
  },
  {
    "id": 94,
    "name": "gostyński, kościański, leszczyński (+2)",
    "counties": "gostyński, kościański, leszczyński, rawicki, Leszno",
    "voivodeship": "wielkopolskie",
    "sejmDistrictId": 36,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 253398,
    "validVotes2023": 183967,
    "turnout2023": 72.6,
    "sejmShares2023": {
      "ko": 29.26,
      "pis": 31.88,
      "td": 17.22,
      "nl": 10.08,
      "konf": 7.33,
      "inne": 4.23
    },
    "winner2023": {
      "name": "Wojciech Stanisław Ziemniak",
      "party": "ko",
      "bloc": "pakt",
      "votes": 91461,
      "share": 49.72,
      "marginVotes": 34665,
      "marginPp": 18.85,
      "runnerUp": "Dorota Słowińska",
      "runnerUpParty": "pis",
      "runnerUpShare": 30.87
    },
    "candidates2023": [
      {
        "name": "Wojciech Stanisław Ziemniak",
        "party": "ko",
        "votes": 91461,
        "share": 49.72
      },
      {
        "name": "Dorota Słowińska",
        "party": "pis",
        "votes": 56796,
        "share": 30.87
      },
      {
        "name": "Adam Mieczysław Gbiorczyk",
        "party": "konf",
        "votes": 19409,
        "share": 10.55
      },
      {
        "name": "Sławomir Marcin Kryjom",
        "party": "bs",
        "votes": 16301,
        "share": 8.86
      }
    ]
  },
  {
    "id": 95,
    "name": "kępiński, krotoszyński, ostrowski (+1)",
    "counties": "kępiński, krotoszyński, ostrowski, ostrzeszowski",
    "voivodeship": "wielkopolskie",
    "sejmDistrictId": 36,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 263808,
    "validVotes2023": 189774,
    "turnout2023": 71.9,
    "sejmShares2023": {
      "ko": 28.82,
      "pis": 37.3,
      "td": 15.52,
      "nl": 7.93,
      "konf": 7.02,
      "inne": 3.4
    },
    "winner2023": {
      "name": "Ewa Jolanta Matecka",
      "party": "ko",
      "bloc": "pakt",
      "votes": 84325,
      "share": 44.43,
      "marginVotes": 14145,
      "marginPp": 7.45,
      "runnerUp": "Łukasz Mikołajczyk",
      "runnerUpParty": "pis",
      "runnerUpShare": 36.98
    },
    "candidates2023": [
      {
        "name": "Ewa Jolanta Matecka",
        "party": "ko",
        "votes": 84325,
        "share": 44.43
      },
      {
        "name": "Łukasz Mikołajczyk",
        "party": "pis",
        "votes": 70180,
        "share": 36.98
      },
      {
        "name": "Piotr Piechowiak",
        "party": "konf",
        "votes": 19201,
        "share": 10.12
      },
      {
        "name": "Manuela Anna Michalak",
        "party": "bs",
        "votes": 16068,
        "share": 8.47
      }
    ]
  },
  {
    "id": 96,
    "name": "jarociński, kaliski, pleszewski (+1)",
    "counties": "jarociński, kaliski, pleszewski, Kalisz",
    "voivodeship": "wielkopolskie",
    "sejmDistrictId": 36,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 237443,
    "validVotes2023": 171048,
    "turnout2023": 72.0,
    "sejmShares2023": {
      "ko": 27.59,
      "pis": 38.5,
      "td": 15.73,
      "nl": 7.51,
      "konf": 6.56,
      "inne": 4.11
    },
    "winner2023": {
      "name": "Janusz Andrzej Pęcherz",
      "party": "ko",
      "bloc": "pakt",
      "votes": 69512,
      "share": 40.64,
      "marginVotes": 5492,
      "marginPp": 3.21,
      "runnerUp": "Andrzej Franciszek Wojtyła",
      "runnerUpParty": "pis",
      "runnerUpShare": 37.43
    },
    "candidates2023": [
      {
        "name": "Janusz Andrzej Pęcherz",
        "party": "ko",
        "votes": 69512,
        "share": 40.64
      },
      {
        "name": "Andrzej Franciszek Wojtyła",
        "party": "pis",
        "votes": 64020,
        "share": 37.43
      },
      {
        "name": "Arkadiusz Stefan Ratajczyk",
        "party": "konf",
        "votes": 11718,
        "share": 6.85
      },
      {
        "name": "Urszula Janczar",
        "party": "bs",
        "votes": 10849,
        "share": 6.34
      },
      {
        "name": "Dawid Borowiak",
        "party": "niez",
        "votes": 9874,
        "share": 5.77
      },
      {
        "name": "Grzegorz Marcin Sapiński",
        "party": "niez",
        "votes": 2898,
        "share": 1.69
      }
    ]
  },
  {
    "id": 97,
    "name": "policki, Szczecin",
    "counties": "policki, Szczecin",
    "voivodeship": "zachodniopomorskie",
    "sejmDistrictId": 41,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 347119,
    "validVotes2023": 261320,
    "turnout2023": 75.3,
    "sejmShares2023": {
      "ko": 44.44,
      "pis": 24.86,
      "td": 12.28,
      "nl": 9.63,
      "konf": 5.93,
      "inne": 2.86
    },
    "winner2023": {
      "name": "Tomasz Paweł Grodzki",
      "party": "ko",
      "bloc": "pakt",
      "votes": 181895,
      "share": 69.61,
      "marginVotes": 102470,
      "marginPp": 39.22,
      "runnerUp": "Agnieszka Kurzawa",
      "runnerUpParty": "pis",
      "runnerUpShare": 30.39
    },
    "candidates2023": [
      {
        "name": "Tomasz Paweł Grodzki",
        "party": "ko",
        "votes": 181895,
        "share": 69.61
      },
      {
        "name": "Agnieszka Kurzawa",
        "party": "pis",
        "votes": 79425,
        "share": 30.39
      }
    ]
  },
  {
    "id": 98,
    "name": "goleniowski, gryficki, gryfiński (+6)",
    "counties": "goleniowski, gryficki, gryfiński, kamieński, myśliborski, pyrzycki, stargardzki, łobeski, Świnoujście",
    "voivodeship": "zachodniopomorskie",
    "sejmDistrictId": 41,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 424690,
    "validVotes2023": 281352,
    "turnout2023": 66.2,
    "sejmShares2023": {
      "ko": 36.1,
      "pis": 32.45,
      "td": 12.94,
      "nl": 9.16,
      "konf": 5.96,
      "inne": 3.39
    },
    "winner2023": {
      "name": "Magdalena Maria Kochan",
      "party": "ko",
      "bloc": "pakt",
      "votes": 176969,
      "share": 62.9,
      "marginVotes": 72586,
      "marginPp": 25.8,
      "runnerUp": "Halina Barbara Szymańska",
      "runnerUpParty": "pis",
      "runnerUpShare": 37.1
    },
    "candidates2023": [
      {
        "name": "Magdalena Maria Kochan",
        "party": "ko",
        "votes": 176969,
        "share": 62.9
      },
      {
        "name": "Halina Barbara Szymańska",
        "party": "pis",
        "votes": 104383,
        "share": 37.1
      }
    ]
  },
  {
    "id": 99,
    "name": "białogardzki, choszczeński, drawski (+3)",
    "counties": "białogardzki, choszczeński, drawski, kołobrzeski, świdwiński, wałecki",
    "voivodeship": "zachodniopomorskie",
    "sejmDistrictId": 40,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 248444,
    "validVotes2023": 165226,
    "turnout2023": 66.5,
    "sejmShares2023": {
      "ko": 37.41,
      "pis": 32.22,
      "td": 12.39,
      "nl": 9.41,
      "konf": 5.83,
      "inne": 2.73
    },
    "winner2023": {
      "name": "Janusz Gromek",
      "party": "ko",
      "bloc": "pakt",
      "votes": 91840,
      "share": 55.58,
      "marginVotes": 37886,
      "marginPp": 22.93,
      "runnerUp": "Barbara Maria Aściukiewicz",
      "runnerUpParty": "pis",
      "runnerUpShare": 32.65
    },
    "candidates2023": [
      {
        "name": "Janusz Gromek",
        "party": "ko",
        "votes": 91840,
        "share": 55.58
      },
      {
        "name": "Barbara Maria Aściukiewicz",
        "party": "pis",
        "votes": 53954,
        "share": 32.65
      },
      {
        "name": "Mariusz Nagórski",
        "party": "konf",
        "votes": 19432,
        "share": 11.76
      }
    ]
  },
  {
    "id": 100,
    "name": "koszaliński, sławieński, szczecinecki (+1)",
    "counties": "koszaliński, sławieński, szczecinecki, Koszalin",
    "voivodeship": "zachodniopomorskie",
    "sejmDistrictId": 40,
    "hasAbroad": false,
    "isSplitCity": false,
    "electorate2023": 226830,
    "validVotes2023": 157600,
    "turnout2023": 69.5,
    "sejmShares2023": {
      "ko": 40.02,
      "pis": 30.46,
      "td": 12.3,
      "nl": 8.0,
      "konf": 6.21,
      "inne": 3.01
    },
    "winner2023": {
      "name": "Stanisław Gawłowski",
      "party": "ko",
      "bloc": "pakt",
      "votes": 66976,
      "share": 42.5,
      "marginVotes": 25877,
      "marginPp": 16.42,
      "runnerUp": "Andrzej Stanisław Jakubowski",
      "runnerUpParty": "pis",
      "runnerUpShare": 26.08
    },
    "candidates2023": [
      {
        "name": "Stanisław Gawłowski",
        "party": "ko",
        "votes": 66976,
        "share": 42.5
      },
      {
        "name": "Andrzej Stanisław Jakubowski",
        "party": "pis",
        "votes": 41099,
        "share": 26.08
      },
      {
        "name": "Jan Kuriata",
        "party": "niez",
        "votes": 14224,
        "share": 9.03
      },
      {
        "name": "Iwona Barbara Maliszewska",
        "party": "bs",
        "votes": 13195,
        "share": 8.37
      },
      {
        "name": "Marcin Przemysław Sychowski",
        "party": "konf",
        "votes": 11468,
        "share": 7.28
      },
      {
        "name": "Marek Adam Łagocki",
        "party": "niez",
        "votes": 10638,
        "share": 6.75
      }
    ]
  }
];
