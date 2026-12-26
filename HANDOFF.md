# Handoff

Everything someone needs to keep working on this site without the earlier chat.

## Message to paste into a new chat

> This is my personal website. Read HANDOFF.md before you change anything. Keep the page white, short and calm, keep the facts exactly as written there, and show me what you changed. First I want to add photo descriptions and get it online with Vercel.

## Who it's for

Recruiters first, friends second. A recruiter should see who Nathan is, what he built and how to reach him within a few seconds.

## What Nathan wants

- A white page, even when the device is in dark mode, with only small hints of pastel.
- Short and simple. He doesn't want a sidebar, an archive page or a long About section.
- Main inspiration: sydneyknguyen.com, for the calm feel, the object for each project, the preview window and the framed photos. Also sharyap.com and photos.sambecker.com. Take the feel, not their code, drawings or images.
- No accomplishment numbers in a big banner at the top.
- No line about which tools helped write the code. Don't claim it was all hand-written either.
- Guitar is a hobby he started recently. Don't present him as a skilled guitarist.
- Hobbies get one line: bouldering, drawing and playing guitar.
- He loves posters, photography and clean clothing-brand style. That is a taste guide, not a section.

Already tried and turned down: a desk with clickable objects ("too simple") and a dark full-screen poster page ("too much"). The project posters from that one now sit inside each opened project.

## What's on the page, in order

1. "Hi, I'm Nathan", a small guitar pick character that watches the mouse, a short intro and links.
2. **Things I've made:** six 3D objects. Clicking one opens a preview window, and "Open project" opens the full version.
3. **Photos and art:** a framed wall that scrolls sideways. Clicking a picture enlarges it and shows its number and camera settings.
4. **Experience.**
5. **Say hi:** hobbies, email link and photo.

## Where things live

| File | What it does |
|---|---|
| `index.html` | All the text and page structure, including previews and project pages. Edit it directly. |
| `css/wall.css` | Layout and look of the main page, previews, photo wall and Poser demo |
| `css/pieces.css` | Shared colors and type, plus the project demos |
| `js/peek.js` | The preview window |
| `js/wall.js` | Project pages, enlarged pictures, the photo wall and the pick |
| `js/pose.js` | The playable Poser demo |
| `js/demos.js`, `js/tab-dp.js`, `js/sound.js` | Guitar, Poser bug and ADIA demos |
| `src/charms.js` | Source for the 3D objects, made with three.js |
| `js/charms.js` | Built from `src/charms.js`. Don't edit it. Run `npm install && npm run icons`. |
| `crimeviz/index.html` | The CrimeViz story, a page of its own shown inside the project |
| `img/wall/` | Photos and clips. `name-s.jpg` is the small one on the wall, `name.jpg` is the enlarged one. |

Good to know:

- `js/demos.js` expects every element it looks up to be in `index.html`. Removing part of a demo can break the others.
- The small posters inside the icon buttons are hidden but needed. Opened projects copy them, and they show up if 3D isn't available.
- Fonts are Manrope for text, Gochi Hand for section labels and Anton for posters, all from Google Fonts.
- Photos had their location data removed. Do the same for new ones.

- `.vercelignore` keeps this file and the README off the live site. Keep the GitHub repo private, or delete this file before making it public.

## Facts that are safe to use

**Nathan Sun**, B.S. in Industrial Engineering at Georgia Tech, concentration in Analytics and Data Science, graduating May 2028.
Email nsun66@gatech.edu, github.com/Nathansun1971, linkedin.com/in/nathan-c-sun.

**Experience**

- Shihao Yang's research group, undergraduate researcher, July 2026 to now. Compares forecasting models on 14 datasets for accuracy, consistency and training time.
- Circular Economy Lab (Vertically Integrated Projects), undergraduate researcher, August 2026 to now. The team builds software that estimates a product's environmental impact. He calculates answers separately to check the engine and helps track down bugs.
- GE Vernova inventory analysis, Fall 2025. This was a student **team project** through Georgia Tech's Community Service Project, never an internship or job. He cleaned over 78,000 records and used SQL to find bins with mixed items. One of 10 finalists out of 43 teams.

**Projects**

- **Guitar tab generator** (December 2026, in progress): turns a recording into guitar tab. Python and FastAPI. Correct note placement went from 52% to 74% on held-out test songs. The browser demo uses the same planning method as the real tool. Code: github.com/Nathansun1971/guitar-tabs
- **Poser** (November 2026, team of four): an iPhone app that helps you copy a pose from a photo and scores the match. Nathan built the first version of the profile and progress side (shot history, streaks, score trends, milestones, share cards) and fixed two bugs. Neal Kotval wrote the pose scoring, and a teammate later redesigned the profile page. Keep that credit. Code: github.com/Neal-Kotval/poser
- **CrimeViz**: began as a class project, rebuilt in December 2026 with 298,669 crime reports from Austin and Los Angeles in 2020. Noon looks like the peak, probably because 12:00 gets entered when the time is unknown. That reason is an inference, so keep words like "probably". After correcting for it, the peak is 6 pm.
- **ADIA Lab Structural Break Challenge**: score went from 0.543 to 0.584, top 2% of 13,000+ submissions. Python, XGBoost and LightGBM.
- **Art**: Transitioning Tides, Stagnant State and Hidden Symphony each won a Scholastic Gold Key.

## Check with Nathan before adding

- His phone number, and any resume PDF that shows it.
- Dollar values or warehouse details from the GE Vernova project.
- Licensed data or unpublished work from the Circular Economy Lab, and any other lab he has joined.
- The reference photos bundled in the Poser app. The rights to them aren't settled, so the demo uses his own photo.
- The Cyberpunk: Edgerunners and Beyblade posters he likes. They're other people's art.
- Photos that clearly show friends' faces.

## Left to do

1. Add Nathan's photo descriptions. The numbers match the ones shown when a picture is enlarged. Each picture is a `<button data-no="…">` in `index.html`. The line under an enlarged picture comes from `data-title` and `data-info`.
2. Put it online with Vercel.
3. After that, add a link preview image: an `og:image` tag with the full web address of a picture.
4. Optional: a resume link, using a version without his phone number.
5. Optional: his resume says CrimeViz covered 4.3 million records in three cities, while this version covers two cities and 298,669 reports. Make the two match, or explain the difference.

### Pictures that need descriptions

1. Ridged green cliffs dropping into a calm blue sea: `img/wall/coast-s.jpg`
2. Sunlight breaking through clouds over a red and green canyon: `img/wall/canyon-s.jpg`
3. Clip of a tall waterfall in a green valley: `img/wall/waterfall.mp4`
4. Nathan taking a photo on the Brooklyn Bridge at night, with lower Manhattan behind: `img/wall/bridge-s.jpg`
5. Dark tiled roofs of a courtyard at the bottom of a steep green gorge: `img/wall/gorge-s.jpg`
6. A green street box covered in torn stickers and a yellow poster: `img/wall/sticker-s.jpg`
7. Colorful portrait with a hand raised to the eye, sinking into swirling orange and blue shapes (Transitioning Tides, his art): `img/art/tides.jpg`
8. Nathan balancing on a fallen log above red rock spires at sunset: `img/wall/log-s.jpg`
9. Clip of a night walk across the Brooklyn Bridge: `img/wall/nightwalk.mp4`
10. Nathan in silhouette, sitting on a rock above a lit-up harbor city at night: `img/wall/harbor-s.jpg`
11. A bright orange pagoda against a cloudy sky: `img/wall/pagoda-s.jpg`
12. Two people and a cat on a bare rock high above a huge city: `img/wall/overlook-s.jpg`
13. Two people on a boulder looking across a hazy granite valley at sunset: `img/wall/valley-s.jpg`
14. Model of a dark ribbed building, open on one side to a bright red, yellow and blue interior (Hidden Symphony, his art): `img/art/symphony.jpg`
15. Drawing of a fish trapped in a round glass bowl on a busy city street (Stagnant State, his art): `img/art/stagnant.jpg`
16. Red ribbons on a lookout railing above rows of pointed green hills: `img/wall/ribbons-s.jpg`
17. City towers outlined in lights, seen from a rooftop at night: `img/wall/citynight-s.jpg`
18. Nathan on a stone wall that climbs a green mountain: `img/wall/greatwall-s.jpg`
19. Clip panning from a rainbow to a red canyon: `img/wall/rainbow.mp4`
