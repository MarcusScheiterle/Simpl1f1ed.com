import React from "react";
import Bg from "./Bg";
import Chapters from "./Chapters";
import Mark from "./Mark";
import Days from "./Days";
import Devices from "./Devices";
import Everything from "./Everything";
import Journey from "./Journey";
import Climb from "./Climb";
import Ranks from "./Ranks";
import Gta from "./Gta";
import Hours from "./Hours";
import Last from "./Last";
import Cost from "./Cost";
import Worlds from "./Worlds";
import cost from "./data/cost.json";
import finished from "./data/finished.json";
import gta from "./data/gta.json";
import hours from "./data/hours.json";
import milestones from "./data/milestones.json";
import profile from "./data/profile.json";
import ranks from "./data/ranks.json";
import story from "./data/story.json";
import { day, num } from "./util";

const NOT_IN_LOGO = ["Garry’s Mod", "Stronghold Kingdoms"];
const played = hours.games.filter((g) => !NOT_IN_LOGO.includes(g.game)).slice(0, 22).map((g) => ({ game: g.game, hours: Math.round(g.xbox + g.pc) }));
const total = hours.totals.xbox + hours.totals.pc + hours.totals.valorant;
const days = Math.round(total / 24);
// Full years from the first dated achievement to the day the stats were read.
const years = profile.readOn.slice(0, 4) - profile.since.slice(0, 4) - (profile.readOn.slice(5) < profile.since.slice(5) ? 1 : 0);
const spent = (h) => (h >= 2 ? `${num(Math.round(h))} hours` : `${Math.round(h * 60)} minutes`);

export default function App() {
  return (
    <>
      <Chapters />
      <header className="hero band on-bg">
        <Bg id="hero" />
        <h1>Simpl1f1ed</h1>
        <div className="opening">
          <p className="lead">In honor of {years} years of gaming.</p>
          <p className="tally">
            <span>{num(profile.achievements)} achievements.</span> <span>{num(profile.gamerscore)} gamerscore.</span> <span>{days} days of play.</span>
          </p>
        </div>
        <Mark games={played} />
      </header>

      <main>
        <Days total={days} hours={hours.totals} games={hours.games} />
        <Journey story={story} milestones={milestones} />
        <section id="climb" className="band on-bg opens">
          <Bg id="climb" />
          <h2>40,000 gamerscore in under two years</h2>
          <p>It took almost ten years to reach 50,000, in June 2020. By May 2022 it was 90,000.</p>
          <Climb milestones={milestones} profile={profile} />
        </section>
        <Gta data={gta} />
        <Hours games={hours.games} />
        <Cost data={cost} hours={total} />
        <Ranks {...ranks} />
        <section id="finished" className="band on-bg opens">
          <Bg id="ark" />
          <h2>{profile.finished} games finished to the last achievement</h2>
          <p>Nothing left to unlock in any of them. Each has its time played and the dates from first achievement to last. The percentage is how few TrueAchievements players of that game have done the same.</p>
          <ol className="done">
            {finished.map((f) => (
              <li key={f.game}>
                <strong>{f.game}</strong>
                <span className="hours-in"><b>{f.hours ? spent(f.hours) : "Xbox 360"}</b> {f.hours ? "" : "hours were not kept"}</span>
                <span className="share">{f.from === f.to ? `All on ${day(f.to)}` : `${day(f.from)} to ${day(f.to)}`}{f.share && `. ${f.share}% have finished it`}</span>
              </li>
            ))}
          </ol>
          <p>Another {profile.ultraRare} single achievements are ones that fewer than 1% of players have.</p>
        </section>
        <Devices />
        <Worlds games={hours.games} />
        <Everything />
        <Last days={days} />
      </main>

      <footer className="band end">
        <p>Xbox history from <a href={profile.source}>TrueAchievements</a>, the Xbox profile, Steam and stat trackers, read on {day(profile.readOn)}.</p>
        <p>This is a personal, non-commercial fan site. It is not official, and none of the companies named here endorse, sponsor or are affiliated with it. Pictures and rank icons come from the games, not from this account, and belong to the games’ makers.</p>
        <div className="credits">
          <p>Simpl1f1ed.com was created under Riot Games’ “Legal Jibber Jabber” policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.</p>
          <p>Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.</p>
          <p>Halo, State of Decay, Forza Horizon and other Xbox Game Studios titles © Microsoft Corporation. Simpl1f1ed.com was created under Microsoft’s “<a href="https://www.xbox.com/en-US/developers/rules">Game Content Usage Rules</a>” using assets from those games, and it is not endorsed by or affiliated with Microsoft.</p>
          <p>Portions of the materials used are trademarks and/or copyrighted works of Epic Games, Inc. All rights reserved by Epic. This material is not official and is not endorsed by Epic.</p>
          <p>This website is not endorsed by or affiliated with EA or its licensors.</p>
          <p>Star Wars: Battlefront II and LEGO Star Wars © Lucasfilm Ltd. Kingdom Hearts © Disney and Square Enix. Cars © Disney/Pixar. Sonic Rush © SEGA. Crash Bandicoot, Spyro, Tony Hawk’s Underground and Guitar Hero © Activision. Ratchet &amp; Clank and ATV Offroad Fury © Sony Interactive Entertainment. SpongeBob SquarePants © Viacom International. Ghost Rider © Marvel. This site is not endorsed by or affiliated with any of them.</p>
          <p>Rainbow Six Siege, The Division, For Honor, The Crew, Assassin’s Creed and Brawlhalla © Ubisoft Entertainment. Roblox © Roblox Corporation. Minecraft © Mojang. Grand Theft Auto and Red Dead Redemption © Rockstar Games and Take-Two Interactive. Overwatch © Blizzard Entertainment. Warframe © Digital Extremes. Phasmophobia © Kinetic Games. Rust and Garry’s Mod © Facepunch Studios. Dead by Daylight © Behaviour Interactive. All other games, names and icons © their owners.</p>
        </div>
      </footer>
    </>
  );
}
