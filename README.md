# Pokeboxes
## About
PokeBoxes

A website where you open a daily mystery box to get a random Pokemon and build a collection. Kind of like collecting Pokemon Cards.
There's also a chance to get a shiny Pokemon!

Live Site: https://kshakes1.github.io/CS2100-KShakes-IndividualCapstone/

## Features
- Open Box: random Pokémon (1 of 1025), shows name, Dex number, type(s), shiny or not; one box per day; 1 in 50 shiny chance
- Collection: everything you've opened, saved in your browser; search by name, filter by type, sort by Dex number or name, shiny only
- Library: every Pokémon, loaded 30 at a time with Load More; same search, filter and sort
- Trainer Profile: form for trainer name, favorite type and 6-digit trainer ID, with validation; saved in your browser
- Cards: colored by type; dual types split diagonally

## API
- PokeAPI https://pokeapi.co/
- /pokemon/{id}: used for data for a Pokemon
- /pokemon?limit=1025: used for the full list for library
- /type/{type}: filtering library by type

## Built With
HTML5, CSS, JavaScript and Hosted on GitHub Pages

## Author
Khalil Shakes,
CS2100 Intro to Web Dev,
University of West Georgia,
Fall 2026
