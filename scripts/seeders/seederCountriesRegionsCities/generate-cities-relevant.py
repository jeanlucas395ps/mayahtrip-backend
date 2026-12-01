#!/usr/bin/env python3
"""Regenera data/cities-relevant-200.json + sql/04-cities-relevant.sql a partir
de cities500.mayahtrip.json (geonameId). Rode após ./build-cities500-json.sh.
"""
from __future__ import annotations

import json
import unicodedata
import uuid
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "data" / "cities500.mayahtrip.json"
OUT_JSON = ROOT / "data" / "cities-relevant-200.json"
OUT_SQL = ROOT / "sql" / "04-cities-relevant.sql"

# Ordem = relevant_sort. Nomes no inglês do GeoNames (cities500.mayahtrip.json).
CURATED: list[tuple[str, str]] = [
    ("Tokyo", "JP"), ("New York City", "US"), ("London", "GB"), ("Paris", "FR"), ("Singapore", "SG"),
    ("Dubai", "AE"), ("Hong Kong", "HK"), ("Los Angeles", "US"), ("Shanghai", "CN"), ("Beijing", "CN"),
    ("Istanbul", "TR"), ("Seoul", "KR"), ("Bangkok", "TH"), ("Sydney", "AU"), ("Moscow", "RU"),
    ("Mexico City", "MX"), ("São Paulo", "BR"), ("Cairo", "EG"), ("Mumbai", "IN"), ("Delhi", "IN"),
    ("Jakarta", "ID"), ("Manila", "PH"), ("Buenos Aires", "AR"), ("Rio de Janeiro", "BR"), ("Berlin", "DE"),
    ("Madrid", "ES"), ("Rome", "IT"), ("Barcelona", "ES"), ("Amsterdam", "NL"), ("Toronto", "CA"),
    ("Chicago", "US"), ("Miami", "US"), ("San Francisco", "US"), ("Washington", "US"), ("Boston", "US"),
    ("Las Vegas", "US"), ("Seattle", "US"), ("Houston", "US"), ("Atlanta", "US"), ("Dallas", "US"),
    ("Vancouver", "CA"), ("Montreal", "CA"), ("Lima", "PE"), ("Bogotá", "CO"), ("Santiago", "CL"),
    ("Lisbon", "PT"), ("Dublin", "IE"), ("Brussels", "BE"), ("Vienna", "AT"), ("Zurich", "CH"),
    ("Geneva", "CH"), ("Prague", "CZ"), ("Budapest", "HU"), ("Warsaw", "PL"), ("Copenhagen", "DK"),
    ("Stockholm", "SE"), ("Oslo", "NO"), ("Helsinki", "FI"), ("Athens", "GR"), ("Milan", "IT"),
    ("Munich", "DE"), ("Frankfurt am Main", "DE"), ("Hamburg", "DE"), ("Cologne", "DE"),
    ("Edinburgh", "GB"), ("Manchester", "GB"), ("Porto", "PT"), ("Valencia", "ES"), ("Seville", "ES"),
    ("Naples", "IT"), ("Florence", "IT"), ("Venice", "IT"), ("Nice", "FR"), ("Lyon", "FR"),
    ("Marseille", "FR"), ("Kyoto", "JP"), ("Osaka", "JP"), ("Yokohama", "JP"), ("Nagoya", "JP"),
    ("Fukuoka", "JP"), ("Sapporo", "JP"), ("Busan", "KR"), ("Taipei", "TW"), ("Guangzhou", "CN"),
    ("Shenzhen", "CN"), ("Chengdu", "CN"), ("Hangzhou", "CN"), ("Xi’an", "CN"), ("Nanjing", "CN"),
    ("Melbourne", "AU"), ("Brisbane", "AU"), ("Perth", "AU"), ("Auckland", "NZ"), ("Wellington", "NZ"),
    ("Christchurch", "NZ"), ("Honolulu", "US"), ("Denver", "US"), ("Phoenix", "US"), ("Philadelphia", "US"),
    ("San Diego", "US"), ("Orlando", "US"), ("New Orleans", "US"), ("Austin", "US"), ("Portland", "US"),
    ("Minneapolis", "US"), ("Detroit", "US"), ("Salt Lake City", "US"), ("Calgary", "CA"), ("Ottawa", "CA"),
    ("Québec", "CA"), ("Edmonton", "CA"), ("Guadalajara", "MX"), ("Monterrey", "MX"), ("Cancún", "MX"),
    ("Tijuana", "MX"), ("Puebla", "MX"), ("Brasília", "BR"), ("Salvador", "BR"), ("Belo Horizonte", "BR"),
    ("Fortaleza", "BR"), ("Recife", "BR"), ("Curitiba", "BR"), ("Porto Alegre", "BR"), ("Manaus", "BR"),
    ("Florianópolis", "BR"), ("Foz do Iguaçu", "BR"), ("Medellín", "CO"), ("Cali", "CO"), ("Cartagena", "CO"),
    ("Cusco", "PE"), ("Arequipa", "PE"), ("Córdoba", "AR"), ("Mendoza", "AR"), ("Rosario", "AR"),
    ("Montevideo", "UY"), ("Asunción", "PY"), ("La Paz", "BO"), ("Santa Cruz de la Sierra", "BO"),
    ("Quito", "EC"), ("Guayaquil", "EC"), ("Caracas", "VE"), ("Panama City", "PA"), ("San José", "CR"),
    ("Havana", "CU"), ("San Juan", "PR"), ("Kingston", "JM"),
    ("Kyiv", "UA"), ("Bucharest", "RO"), ("Sofia", "BG"), ("Belgrade", "RS"), ("Zagreb", "HR"),
    ("Ljubljana", "SI"), ("Bratislava", "SK"), ("Vilnius", "LT"), ("Riga", "LV"), ("Tallinn", "EE"),
    ("Sarajevo", "BA"), ("Skopje", "MK"), ("Tirana", "AL"), ("Chișinău", "MD"), ("Minsk", "BY"),
    ("Tbilisi", "GE"), ("Yerevan", "AM"), ("Baku", "AZ"), ("Ankara", "TR"), ("Antalya", "TR"), ("İzmir", "TR"),
    ("Tel Aviv", "IL"), ("Jerusalem", "IL"), ("Amman", "JO"), ("Beirut", "LB"), ("Tehran", "IR"),
    ("Baghdad", "IQ"), ("Riyadh", "SA"), ("Jeddah", "SA"), ("Mecca", "SA"), ("Medina", "SA"),
    ("Doha", "QA"), ("Abu Dhabi", "AE"), ("Manama", "BH"), ("Kuwait City", "KW"), ("Muscat", "OM"),
    ("Casablanca", "MA"), ("Marrakesh", "MA"), ("Rabat", "MA"), ("Tunis", "TN"), ("Algiers", "DZ"),
    ("Accra", "GH"), ("Abidjan", "CI"), ("Dakar", "SN"), ("Lagos", "NG"), ("Abuja", "NG"),
    ("Nairobi", "KE"), ("Addis Ababa", "ET"), ("Dar es Salaam", "TZ"), ("Kampala", "UG"), ("Kigali", "RW"),
    ("Johannesburg", "ZA"), ("Cape Town", "ZA"), ("Durban", "ZA"), ("Pretoria", "ZA"), ("Luanda", "AO"),
    ("Maputo", "MZ"), ("Lusaka", "ZM"), ("Harare", "ZW"), ("Antananarivo", "MG"),
    ("New Delhi", "IN"), ("Bengaluru", "IN"), ("Chennai", "IN"), ("Kolkata", "IN"), ("Hyderabad", "IN"),
    ("Pune", "IN"), ("Jaipur", "IN"), ("Ahmedabad", "IN"), ("Karachi", "PK"), ("Lahore", "PK"),
    ("Islamabad", "PK"), ("Dhaka", "BD"), ("Colombo", "LK"), ("Kathmandu", "NP"), ("Yangon", "MM"),
    ("Hanoi", "VN"), ("Ho Chi Minh City", "VN"), ("Phnom Penh", "KH"), ("Vientiane", "LA"),
    ("Chiang Mai", "TH"), ("Phuket", "TH"), ("Pattaya", "TH"), ("Kuala Lumpur", "MY"), ("George Town", "MY"),
    ("Denpasar", "ID"), ("Surabaya", "ID"), ("Bandung", "ID"), ("Cebu City", "PH"), ("Macau", "MO"),
    ("Ulaanbaatar", "MN"), ("Almaty", "KZ"), ("Astana", "KZ"), ("Tashkent", "UZ"), ("Malé", "MV"),
    ("Reykjavík", "IS"), ("Luxembourg", "LU"), ("Monaco", "MC"), ("Andorra la Vella", "AD"),
    ("Valletta", "MT"), ("Nicosia", "CY"), ("Limassol", "CY"), ("Thessaloniki", "GR"), ("Heraklion", "GR"),
    ("Dubrovnik", "HR"), ("Split", "HR"), ("Kraków", "PL"), ("Gdańsk", "PL"), ("Wrocław", "PL"),
    ("Rotterdam", "NL"), ("The Hague", "NL"), ("Antwerp", "BE"), ("Basel", "CH"), ("Lausanne", "CH"),
    ("Salzburg", "AT"), ("Innsbruck", "AT"), ("Gothenburg", "SE"), ("Bergen", "NO"), ("Aarhus", "DK"),
    ("Granada", "ES"), ("Málaga", "ES"), ("Palma", "ES"), ("Bilbao", "ES"), ("Ibiza", "ES"),
    ("Las Palmas de Gran Canaria", "ES"), ("Santa Cruz de Tenerife", "ES"),
    ("Bordeaux", "FR"), ("Toulouse", "FR"), ("Strasbourg", "FR"), ("Cannes", "FR"), ("Montpellier", "FR"),
    ("Düsseldorf", "DE"), ("Stuttgart", "DE"), ("Dresden", "DE"), ("Leipzig", "DE"), ("Nuremberg", "DE"),
    ("Bologna", "IT"), ("Turin", "IT"), ("Verona", "IT"), ("Genoa", "IT"), ("Palermo", "IT"),
    ("Liverpool", "GB"), ("Bristol", "GB"), ("Brighton", "GB"), ("Oxford", "GB"), ("Cambridge", "GB"),
    ("Cardiff", "GB"), ("Belfast", "GB"), ("Glasgow", "GB"), ("Birmingham", "GB"),
    ("Alexandria", "EG"), ("Giza", "EG"), ("Luxor", "EG"), ("Sharm el-Sheikh", "EG"),
    ("Funchal", "PT"), ("Faro", "PT"), ("Coimbra", "PT"), ("Braga", "PT"),
    ("Oaxaca", "MX"), ("Playa del Carmen", "MX"), ("San Miguel de Allende", "MX"),
    ("San Carlos de Bariloche", "AR"), ("Ushuaia", "AR"), ("Puerto Iguazú", "AR"), ("Salta", "AR"),
    ("Natal", "BR"), ("Maceió", "BR"), ("Belém", "BR"), ("Gramado", "BR"),
    ("Queenstown", "NZ"), ("Cairns", "AU"), ("Gold Coast", "AU"), ("Adelaide", "AU"), ("Canberra", "AU"),
    ("Hobart", "AU"), ("Nara", "JP"), ("Kobe", "JP"), ("Hiroshima", "JP"), ("Jeju City", "KR"),
    ("Hoi An", "VN"), ("Da Nang", "VN"), ("Nha Trang", "VN"), ("Huế", "VN"),
    ("Siem Reap", "KH"), ("Ko Samui", "TH"), ("Krabi", "TH"), ("Yogyakarta", "ID"),
    ("Kota Kinabalu", "MY"), ("Malacca", "MY"), ("Sharjah", "AE"), ("Bodrum", "TR"),
    ("Mykonos", "GR"), ("Rhodes", "GR"), ("Paphos", "CY"),
    ("Essaouira", "MA"), ("Fes", "MA"), ("Victoria Falls", "ZW"), ("Windhoek", "NA"), ("Gaborone", "BW"),
    ("Port Louis", "MU"), ("Victoria", "SC"), ("Suva", "FJ"), ("Papeete", "PF"), ("Nouméa", "NC"),
    ("Port Moresby", "PG"), ("Bishkek", "KG"), ("Dushanbe", "TJ"), ("Ashgabat", "TM"),
    ("Damascus", "SY"), ("Sanaa", "YE"), ("Tripoli", "LY"), ("Podgorica", "ME"), ("Vaduz", "LI"),
    ("San Marino", "SM"), ("Vatican City", "VA"), ("Nuuk", "GL"), ("Anchorage", "US"),
    ("Nashville", "US"), ("Charleston", "US"), ("Savannah", "US"), ("Santa Fe", "US"), ("Key West", "US"),
    ("Niagara Falls", "CA"), ("Banff", "CA"),
]

ALIASES: dict[tuple[str, str], list[str]] = {
    ("US", "washington"): ["Washington"],
    ("CN", "xi'an"): ["Xi’an", "Xi'an", "Xian"],
    ("IN", "new delhi"): ["New Delhi", "Delhi"],
    ("IN", "bengaluru"): ["Bengaluru", "Bangalore"],
    ("KR", "jeju city"): ["Jeju City", "Jeju"],
    ("TR", "izmir"): ["İzmir", "Izmir"],
    ("CA", "quebec"): ["Québec", "Quebec", "Quebec City"],
    ("MX", "cancun"): ["Cancún", "Cancun"],
    ("IS", "reykjavik"): ["Reykjavík", "Reykjavik"],
    ("MA", "marrakesh"): ["Marrakesh", "Marrakech"],
    ("MA", "fes"): ["Fes", "Fez", "Fès"],
    ("LU", "luxembourg"): ["Luxembourg", "Luxembourg City"],
    ("MV", "male"): ["Malé", "Male"],
    ("KZ", "astana"): ["Astana", "Nur-Sultan"],
    ("VN", "hue"): ["Huế", "Hue"],
    ("ES", "palma"): ["Palma", "Palma de Mallorca"],
    ("ES", "ibiza"): ["Ibiza", "Eivissa"],
    ("DE", "frankfurt am main"): ["Frankfurt am Main", "Frankfurt"],
    ("NL", "the hague"): ["The Hague", "Den Haag", "'s-Gravenhage"],
    ("UA", "kyiv"): ["Kyiv", "Kiev"],
    ("MD", "chisinau"): ["Chișinău", "Chisinau"],
    ("CO", "bogota"): ["Bogotá", "Bogota"],
    ("PY", "asuncion"): ["Asunción", "Asuncion"],
    ("CR", "san jose"): ["San José", "San Jose"],
    ("PL", "krakow"): ["Kraków", "Krakow"],
    ("PL", "gdansk"): ["Gdańsk", "Gdansk"],
    ("PL", "wroclaw"): ["Wrocław", "Wroclaw"],
}


def fold(s: str) -> str:
    s = unicodedata.normalize("NFKD", s or "")
    s = "".join(ch for ch in s if not unicodedata.combining(ch))
    return " ".join(s.lower().replace("’", "'").replace("ʻ", "'").replace(",", " ").split())


def main() -> None:
    if not SOURCE.exists():
        raise SystemExit(f"faltando {SOURCE} — rode ./build-cities500-json.sh primeiro")

    data = json.loads(SOURCE.read_text(encoding="utf-8"))
    by_key: dict[tuple[str, str], dict] = {}
    by_iso: dict[str, list] = {}
    for c in data:
        by_iso.setdefault(c["iso2"], []).append(c)
        labels = {c["name"], *((c.get("translations") or {}).values())}
        for label in labels:
            if not label:
                continue
            key = (c["iso2"], fold(label))
            prev = by_key.get(key)
            if prev is None or c["population"] > prev["population"]:
                by_key[key] = c

    def resolve(name: str, iso: str):
        f = fold(name)
        for label in ALIASES.get((iso, f), [name]):
            hit = by_key.get((iso, fold(label)))
            if hit:
                return hit
        for c in by_iso.get(iso, []):
            if fold(c["name"]) == f:
                return c
        return None

    seen: set[int] = set()
    resolved: list[dict] = []
    missed: list[tuple[str, str]] = []
    for name, iso in CURATED:
        c = resolve(name, iso)
        if not c:
            missed.append((name, iso))
            continue
        if c["geonameId"] in seen:
            continue
        seen.add(c["geonameId"])
        resolved.append(c)

    counts = Counter(c["iso2"] for c in resolved)
    for c in data:
        if len(resolved) >= 200:
            break
        if c["geonameId"] in seen or counts[c["iso2"]] >= 8 or c["population"] < 500_000:
            continue
        seen.add(c["geonameId"])
        counts[c["iso2"]] += 1
        resolved.append(c)

    resolved = resolved[:200]
    rows = []
    for i, c in enumerate(resolved, 1):
        rows.append(
            {
                "sort": i,
                "geonameId": c["geonameId"],
                "name": c["name"],
                "iso2": c["iso2"],
                "population": c["population"],
                "id": str(uuid.uuid5(uuid.NAMESPACE_URL, f"mayahtrip:geo:city:{c['geonameId']}")),
            }
        )

    OUT_JSON.write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    lines = [
        "-- 200 cidades relevantes (busca prioriza is_relevant).",
        "-- Chaves: geonameId do cities500.mayahtrip.json + UUID v5 mayahtrip:geo:city:{geonameId}.",
        "-- Match: id estável OU (iso2 + lower(name)) — cobre import MayahTrip e mirror GitHub.",
        "BEGIN;",
        "UPDATE geography.cities SET is_relevant = false, relevant_sort = 0 WHERE is_relevant = true;",
        "UPDATE geography.cities AS c",
        "SET is_relevant = true, relevant_sort = v.sort",
        "FROM (VALUES",
    ]
    vals = []
    for r in rows:
        name = r["name"].replace("'", "''")
        vals.append(f"  ('{r['id']}'::uuid, {r['geonameId']}, '{name}', '{r['iso2']}', {r['sort']})")
    lines.append(",\n".join(vals))
    lines += [
        ") AS v(id, geoname_id, name, iso2, sort)",
        "JOIN geography.countries p ON UPPER(p.iso2) = v.iso2",
        "WHERE c.country_id = p.id",
        "  AND (c.id = v.id OR lower(c.name) = lower(v.name));",
        "COMMIT;",
        "",
    ]
    OUT_SQL.write_text("\n".join(lines), encoding="utf-8")

    print(f"ok {len(rows)} cidades → {OUT_JSON.name} + {OUT_SQL.name}")
    if missed:
        print(f"avisos não resolvidos ({len(missed)}):", ", ".join(f"{n}/{i}" for n, i in missed[:12]))


if __name__ == "__main__":
    main()
