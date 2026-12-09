export type GridPoint={x:number;y:number};

/** A* over a row-major walkability grid. Diagonals cannot cut obstacle corners. */
export function findGridPath(
  walkable:Uint8Array,columns:number,rows:number,start:GridPoint,goal:GridPoint,
):GridPoint[]{
  if(!columns||!rows||walkable.length!==columns*rows)return [];
  const nearest=(p:GridPoint)=>{
    const sx=Math.max(0,Math.min(columns-1,Math.floor(p.x))),sy=Math.max(0,Math.min(rows-1,Math.floor(p.y)));
    if(walkable[sy*columns+sx])return {x:sx,y:sy};
    for(let r=1;r<Math.max(columns,rows);r++){
      let best:GridPoint|undefined,bd=Infinity;
      for(let y=Math.max(0,sy-r);y<=Math.min(rows-1,sy+r);y++)for(let x=Math.max(0,sx-r);x<=Math.min(columns-1,sx+r);x++){
        if(Math.max(Math.abs(x-sx),Math.abs(y-sy))!==r||!walkable[y*columns+x])continue;
        const d=(x-sx)**2+(y-sy)**2;if(d<bd){best={x,y};bd=d}
      }
      if(best)return best;
    }
    return undefined;
  };
  const from=nearest(start),to=nearest(goal);if(!from||!to)return [];
  const n=columns*rows,idx=(p:GridPoint)=>p.y*columns+p.x,si=idx(from),ti=idx(to);
  const g=new Float64Array(n);g.fill(Infinity);g[si]=0;
  const prev=new Int32Array(n);prev.fill(-1);
  const closed=new Uint8Array(n),heap:{i:number;f:number}[]=[];
  const heuristic=(x:number,y:number)=>{const dx=Math.abs(x-to.x),dy=Math.abs(y-to.y);return Math.max(dx,dy)+(Math.SQRT2-1)*Math.min(dx,dy)};
  const push=(i:number,f:number)=>{let k=heap.length;heap.push({i,f});while(k){const p=(k-1)>>1;if(heap[p].f<=f)break;heap[k]=heap[p];k=p}heap[k]={i,f}};
  const pop=()=>{const root=heap[0],last=heap.pop()!;if(heap.length){let k=0;while(true){let c=k*2+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1].f<heap[c].f)c++;if(heap[c].f>=last.f)break;heap[k]=heap[c];k=c}heap[k]=last}return root};
  push(si,heuristic(from.x,from.y));let best=si,bestH=heuristic(from.x,from.y);
  const dirs=[[-1,0,1],[1,0,1],[0,-1,1],[0,1,1],[-1,-1,Math.SQRT2],[1,-1,Math.SQRT2],[-1,1,Math.SQRT2],[1,1,Math.SQRT2]] as const;
  while(heap.length){const cur=pop(),i=cur.i;if(closed[i])continue;closed[i]=1;const x=i%columns,y=Math.floor(i/columns),h=heuristic(x,y);if(h<bestH){best=i;bestH=h}if(i===ti){best=i;break}
    for(const [dx,dy,cost] of dirs){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=columns||ny>=rows)continue;const ni=ny*columns+nx;if(!walkable[ni]||closed[ni])continue;if(dx&&dy&&(!walkable[y*columns+nx]||!walkable[ny*columns+x]))continue;const ng=g[i]+cost;if(ng>=g[ni])continue;g[ni]=ng;prev[ni]=i;push(ni,ng+heuristic(nx,ny))}
  }
  const path:number[]=[];for(let i=best;i!==-1;i=prev[i]){path.push(i);if(i===si)break}if(path.at(-1)!==si)return [];
  path.reverse();return path.map(i=>({x:i%columns,y:Math.floor(i/columns)}));
}
