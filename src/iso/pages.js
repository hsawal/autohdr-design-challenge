// Route name to page component.
import { ExplorePage } from "./Explore";
import { ToolsPage } from "./Tools";
import { ToolPage } from "./ToolPage";
import { MadeWithPage } from "./MadeWith";
import { PostPage } from "./Post";
import { LeaderboardPage } from "./Leaderboard";
import { GalleryItemPage, GalleryPage } from "./Gallery";
import { PublishPage } from "./Publish";
import { UploadPage } from "./Upload";
import { ProfilePage } from "./Profile";
import { EditPage } from "./Editor";
import { ActivityPage } from "./Activity";
import { CreateToolPage } from "./CreateTool";

export const pages = {
  explore: ExplorePage, tools: ToolsPage, tool: ToolPage, madewith: MadeWithPage, post: PostPage, shoot: PostPage,
  leaderboard: LeaderboardPage, gallery: GalleryPage, galleryitem: GalleryItemPage, publish: PublishPage, upload: UploadPage, profile: ProfilePage, edit: EditPage, activity: ActivityPage, createtool: CreateToolPage,
};
