# TRMNL RET Station Plugin

A [TRMNL](https://trmnl.com/) plugin which allows you to see the coming departures at a certain metro station in Rotterdam.

![](screenshot.png)

Heavily inspired by [NS Station](https://trmnl.com/recipes/ns-station-390680) by [Henrique Dias](https://hacdias.com/).

## Aliasing

Me and a friend were discussing alternative names for some stations, so I added an advanced config that takes JSON like so:

```json
{
  "aliases": {
    "Rotterdam Centraal": "Centraal Station",
    "Vlaardingen Oost": "Oosthavenkade",
    "Spijkenisse Centrum": "Raadhuislaan",
    "Hoek van Holland Haven": "Hoekse Haven",
    "Vlaardingen West": "Marathonweg",
    "Pijnacker Zuid": "Keijzershof",
    "Maassluis Centrum": "Sluispolder",
    "Maassluis West": "Koningshoek",
    "Vlaardingen Centrum": "Vettenoord",
    "Berkel Westpolder": "Westpolder",
    "Leidschendam-Voorburg": "Oosteinde",
    "Schiedam Nieuwland": "Nieuwland",
    "Pijnacker Centrum": "Oostlaan",
    "Hoek van Holland Strand": "Strand",
    "Hoek v Holland Strand": "Strand",
    "Meijersplein / Airport": "Meijersplein"
  }
}
```
