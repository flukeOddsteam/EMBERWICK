import {describe,it,expect} from 'vitest';
import {findGridPath} from '../src/pathfinding';

describe('grid A* pathfinding',()=>{
  it('routes around a wall through its opening',()=>{
    const columns=9,rows=7,open=new Uint8Array(columns*rows).fill(1);
    for(let y=0;y<rows;y++)if(y!==5)open[y*columns+4]=0;
    const path=findGridPath(open,columns,rows,{x:1,y:1},{x:7,y:1});
    expect(path.length).toBeGreaterThan(6);
    expect(path.at(-1)).toEqual({x:7,y:1});
    expect(path.some(p=>p.y>=5)).toBe(true);
    for(const p of path)expect(open[p.y*columns+p.x]).toBe(1);
  });
  it('snaps a blocked destination to its nearest reachable cell',()=>{
    const open=new Uint8Array(25).fill(1);open[2*5+2]=0;
    const path=findGridPath(open,5,5,{x:0,y:2},{x:2,y:2});
    expect(path.length).toBeGreaterThan(0);
    expect(path.at(-1)).toEqual({x:2,y:1});
  });
  it('does not cut diagonally between two blocked corners',()=>{
    const open=new Uint8Array(25).fill(1);open[1*5+2]=0;open[2*5+1]=0;
    const path=findGridPath(open,5,5,{x:1,y:1},{x:2,y:2});
    expect(path.at(-1)).toEqual({x:2,y:2});
    expect(path.length).toBeGreaterThan(2);
  });
});
