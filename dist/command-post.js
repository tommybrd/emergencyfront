// VPC sur les lieux : l'escalier sort et le mât d'antenne monte ; tout est rentré avant de rouler.
const MAST_LIFT=1.85,SECONDS=5;
export function updateCommandPost(e,seconds){
 const post=e.model?.userData.commandPost;if(!post)return;
 const target=e.status==='scene'&&!e.path?1:0,step=Math.max(0,seconds)/SECONDS;
 post.progress=e.path?0:post.progress+Math.sign(target-post.progress)*Math.min(Math.abs(target-post.progress),step);
 post.stairs.visible=post.progress>.15;post.mast.position.y=post.rest+MAST_LIFT*post.progress;
}
