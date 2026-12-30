// One skill going round once. The line leaves the end of the command and comes back up as its slash.
export function SkillLoop() {
  return (
    <div className="loop-box">
      <div className="loop">
        <svg className="loop-wide" viewBox="0 0 1192 640" aria-hidden="true">
          <path d="M1102 158C1142 166 1160 200 1160 290M1160 412C1160 500 1120 545 1030 545H905M345 545H175C85 545 62 490 82 420L163 98" />
        </svg>
        <svg className="loop-tall" viewBox="0 0 358 640" preserveAspectRatio="none" aria-hidden="true">
          <path d="M329 108C346 111 353 122 353 144V590C353 612 340 622 320 622H42C16 622 5 606 5 582V240C5 205 8 190 14 166L35 90" />
        </svg>
        <p className="loop-name"><span className="sr-only">/</span>be-ambitious</p>
        <ol>
          <li className="loop-made"><small>Me, December 23</small><p>“Make me a skill called be-ambitious”</p></li>
          <li className="loop-wrong"><small>Me, December 26, when Claude hadn’t<br />opened the website I asked about</small><p>“I think your idea makes no sense”</p></li>
          <li className="loop-added"><small>December 30, added to the skill</small><p>“use the current version the way its user does before you write”</p></li>
          <li className="loop-again"><small>Later on December 30</small><p>I used it again to plan this picture</p></li>
        </ol>
      </div>
    </div>
  )
}
