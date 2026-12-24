import "@/shared/design/setup";
import {useEffect, useState} from "react";
import {createRoot} from "react-dom/client";
import {Button} from "@/shared/components/Button";
import {Chrome} from "./chrome";
import Feed from "./feed";
import Review from "./review";

const kit = window.KIT;
const examples = kit.tools.filter(tool => tool.comparison);
const currentPath = () => location.hash.split("?")[0].replace(/\/$/, "");

function openInputs(media) {
  const tool = kit.tools.find(item => item.id === media.assetId);
  if (!tool) return;
  const hash = "#/" + tool.type + "/" + tool.id;
  if (tool.comparison) location.hash = hash;
  else location.href = "?sample=1&example=" + encodeURIComponent(media.id) + hash;
}

function Community() {
  const [path, setPath] = useState(currentPath);
  const tool = path === "#/feed/examples" ? examples[0] : examples.find(item => path === "#/" + item.type + "/" + item.id);
  useEffect(() => {
    const update = () => setPath(currentPath());
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  useEffect(() => {
    document.title = (tool?.name || "Live Feed") + " | AutoHDR";
    window.scrollTo(0, 0);
  }, [path, tool]);
  return <div className="community-feed">
    <Chrome tab="feed" detail={Boolean(tool)}/>
    {path === "#/feed/empty" ?
      <main className="kit-feed-start">
        <h1>Live Feed</h1>
        <Button id="populate" variant="dark" size="md" onClick={() => location.hash = "#/feed/shoot"}>
          Populate Placeholder Generations Shared to Feed
        </Button>
      </main>
      : tool ? <Review key={tool.id} tool={tool} examples={examples}/>
      : <Feed kit={kit} onOpen={openInputs}/>}
  </div>;
}
createRoot(document.getElementById("editor")).render(<Community/>);
