import {Button} from "@/shared/components/Button";
import "./review.css";

function Media({item}) {
  const label = item.name;
  return <figure>
    {item.kind === "video" ?
      <video controls playsInline preload="metadata" poster={item.poster} src={item.src} aria-label={label}/> :
      item.kind === "audio" ?
        <audio controls preload="metadata" src={item.src} aria-label={label}/> :
        <a href={item.src} target="_blank" rel="noreferrer"><img loading="lazy" src={item.src} alt={label}/></a>}
    <figcaption>
      <span>{label}</span>
      <span>{item.width && item.height ? item.width + " × " + item.height : null}
        {item.durationSeconds ? "  " + Number(item.durationSeconds.toFixed(2)) + "s" : null}</span>
    </figcaption>
  </figure>;
}

function Fields({values}) {
  return <dl>{Object.entries(values).map(([key, value]) =>
    <div key={key}>
      <dt>{key}</dt>
      <dd>{value}</dd>
    </div>
  )}</dl>;
}

export default function Review({tool, examples}) {
  const {inputs, output, outputs} = tool.creator;
  const index = examples.indexOf(tool);
  const navigate = i => {
    const next = examples[(i + examples.length) % examples.length];
    location.hash = "#/" + next.type + "/" + next.id;
  };
  return <main className="kit-review">
    <nav aria-label="Sample comparisons">
      <a href={"#/feed/" + tool.type + "?post=post-" + tool.id}>‹ Back to Feed</a>
      <div>
        <Button variant="glass" size="icon" aria-label="Previous example" onClick={() => navigate(index-1)}>‹</Button>
        <select aria-label="Choose an example" value={index} onChange={e => navigate(Number(e.target.value))}>
          {examples.map((example,i) => <option key={example.id} value={i}>{i+1}. {example.name}</option>)}
        </select>
        <Button variant="glass" size="icon" aria-label="Next example" onClick={() => navigate(index+1)}>›</Button>
      </div>
    </nav>
    <h1>{tool.name}</h1>
    {tool.demoProperty && <p>Property details are fictional.</p>}
    <div className="kit-review-pair">
      <section>
        <h2>Request Inputs</h2>
        <div className="kit-review-files">{inputs.map(item => <Media key={item.src} item={item}/>)}</div>
        {tool.style && <div className="kit-request-values">
          <h3>Request Settings</h3>
          <Fields values={{Project: tool.sampleName, Style: tool.style}}/>
        </div>}
      </section>
      <section>
        <h2>Output</h2>
        <Media item={output}/>
        {outputs.length > 1 && <>
          <h3>Additional Outputs</h3>
          <div className="kit-review-files">{outputs.slice(1).map(item => <Media key={item.src} item={item}/>)}</div>
        </>}
        <details>
          <summary>Output Details</summary>
          <Fields values={{
            Format: output.src.split(".").pop().toUpperCase(),
            Dimensions: output.width + " × " + output.height,
            Files: outputs.length,
          }}/>
        </details>
      </section>
    </div>
  </main>;
}
