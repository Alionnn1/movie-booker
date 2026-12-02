-- Replace the sample movies with real films (same ids, so showtimes and bookings stay linked).
-- tmdb_id is used by the app to load the real poster from The Movie Database (TMDB).
alter table public.movies add column if not exists tmdb_id int;

update public.movies set title = 'The Hunger Games: Sunrise on the Reaping', genres = '{Action,Sci-Fi,Drama}', duration_min = 158,
  age_rating = 'PG-13', score = 0, release_year = 2026, release_label = 'In cinemas', language = 'English',
  director = 'Francis Lawrence', cast_members = '{"Joseph Zada","Jesse Plemons","Ralph Fiennes"}',
  synopsis = 'Twenty-four years before Katniss, a 16-year-old Haymitch Abernathy is chosen for the 50th Hunger Games, where every district must send twice as many tributes.',
  status = 'now_showing', tmdb_id = 1300968 where id = 'm1';

update public.movies set title = 'Focker In-Law', genres = '{Comedy}', duration_min = 105,
  age_rating = 'PG-13', score = 0, release_year = 2026, release_label = 'In cinemas', language = 'English',
  director = 'John Hamburg', cast_members = '{"Robert De Niro","Ben Stiller","Ariana Grande"}',
  synopsis = 'Greg Focker''s son wants to propose to a woman Greg thinks is wrong for him, and this time Jack Byrnes is on her side.',
  status = 'now_showing', tmdb_id = 1400336 where id = 'm2';

update public.movies set title = 'Hexed', genres = '{Animation,Comedy}', duration_min = 99,
  age_rating = 'PG', score = 0, release_year = 2026, release_label = 'In cinemas', language = 'English',
  director = 'Fawn Veerasunthorn, Jason Hand', cast_members = '{"Hailee Steinfeld","Rashida Jones","Jodie Foster"}',
  synopsis = 'A restless teenager discovers she has magic and is pulled from the suburbs into a world of witches, where she and her mother uncover family secrets.',
  status = 'now_showing', tmdb_id = 1538497 where id = 'm3';

update public.movies set title = 'Violent Night 2', genres = '{Action,Comedy}', duration_min = 111,
  age_rating = 'R', score = 0, release_year = 2026, release_label = 'In cinemas', language = 'English',
  director = 'Tommy Wirkola', cast_members = '{"David Harbour","Kristen Bell","Jared Harris"}',
  synopsis = 'Without his magic and on the naughty list, Santa has to find the Christmas spirit again while facing a ruthless gangster terrorising a small town.',
  status = 'now_showing', tmdb_id = 1078446 where id = 'm4';

update public.movies set title = 'Ebenezer: A Christmas Carol', genres = '{Drama,Horror}', duration_min = 116,
  age_rating = 'R', score = 0, release_year = 2026, release_label = 'In cinemas', language = 'English',
  director = 'Ti West', cast_members = '{"Johnny Depp","Rupert Grint","Andrea Riseborough"}',
  synopsis = 'A dark take on the classic story: a miserly London businessman is shown visions of his past, present and future and given one chance to change.',
  status = 'now_showing', tmdb_id = 1567605 where id = 'm5';

update public.movies set title = 'Wild Horse Nine', genres = '{Comedy,Drama}', duration_min = 117,
  age_rating = 'R', score = 0, release_year = 2026, release_label = 'In cinemas', language = 'English',
  director = 'Martin McDonagh', cast_members = '{"John Malkovich","Sam Rockwell","Steve Buscemi"}',
  synopsis = 'In 1973, two ageing CIA officers travel to Easter Island, where failing health and old secrets force them to face their violent past.',
  status = 'now_showing', tmdb_id = 891621 where id = 'm6';

update public.movies set title = 'I Play Rocky', genres = '{Drama}', duration_min = 128,
  age_rating = 'PG-13', score = 0, release_year = 2026, release_label = 'In cinemas', language = 'English',
  director = 'Peter Farrelly', cast_members = '{"Anthony Ippolito","AnnaSophia Robb","Toby Kebbell"}',
  synopsis = 'The true story of how a struggling actor named Sylvester Stallone wrote Rocky and fought the studio to play the lead himself.',
  status = 'now_showing', tmdb_id = 1286656 where id = 'm7';

update public.movies set title = 'Godzilla Minus Zero', genres = '{Action,Sci-Fi,Horror}', duration_min = 135,
  age_rating = 'PG-13', score = 0, release_year = 2026, release_label = 'In cinemas', language = 'Japanese',
  director = 'Takashi Yamazaki', cast_members = '{"Ryunosuke Kamiki","Minami Hamabe","Min Tanaka"}',
  synopsis = 'In 1949, post-war Japan faces a new monster, and Godzilla returns to fight it.',
  status = 'now_showing', tmdb_id = 1381071 where id = 'm8';

update public.movies set title = 'Avengers: Doomsday', genres = '{Action,Sci-Fi}', duration_min = 165,
  age_rating = 'PG-13', score = 0, release_year = 2026, release_label = 'Coming 18 December', language = 'English',
  director = 'Anthony Russo, Joe Russo', cast_members = '{"Robert Downey Jr.","Chris Evans","Chris Hemsworth"}',
  synopsis = 'As the multiverse starts to collapse, heroes from three universes team up against Doctor Doom.',
  status = 'coming_soon', tmdb_id = 1003596 where id = 'm9';

update public.movies set title = 'Dune: Part Three', genres = '{Sci-Fi,Drama}', duration_min = 150,
  age_rating = 'PG-13', score = 0, release_year = 2026, release_label = 'Coming 18 December', language = 'English',
  director = 'Denis Villeneuve', cast_members = '{"Timothée Chalamet","Zendaya","Jason Momoa"}',
  synopsis = 'Years after taking the throne, Emperor Paul Atreides must face the cost of his rule as rebellion and old allies close in.',
  status = 'coming_soon', tmdb_id = 1170608 where id = 'm10';
