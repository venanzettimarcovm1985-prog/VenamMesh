// Cronologia limitata: la geometria non viene duplicata; ogni caricamento apre una nuova storia.
export class History {
 constructor({maxEntries=60,maxBytes=32*1024*1024,onChange=()=>{}}={}){this.maxEntries=maxEntries;this.maxBytes=maxBytes;this.onChange=onChange;this.entries=[];this.cursor=-1;this.bytes=0;}
 pack(state,label,key=null){const {selected,view,readouts,...data}=state;const signature=JSON.stringify(data);return {state,label,key,time:Date.now(),signature,bytes:(selected?.byteLength??0)+signature.length*2+JSON.stringify(readouts??{}).length*2+1024};}
 equal(a,b){if(!a||a.signature!==b.signature)return false;const x=a.state.selected,y=b.state.selected;if(x.length!==y.length)return false;for(let i=0;i<x.length;i++)if(x[i]!==y[i])return false;return true;}
 reset(state){this.entries=[this.pack(state,'Mesh caricata')];this.cursor=0;this.bytes=this.entries[0].bytes;this.onChange();}
 commit(state,label,key=null){const entry=this.pack(state,label,key),current=this.entries[this.cursor];if(this.equal(current,entry))return false;
  const hadFuture=this.cursor<this.entries.length-1;this.entries.splice(this.cursor+1);
  if(!hadFuture&&key&&this.cursor>0&&current.key===key&&entry.time-current.time<900)this.entries[this.cursor]=entry;
  else{this.entries.push(entry);this.cursor++;}
  this.bytes=this.entries.reduce((sum,e)=>sum+e.bytes,0);
  while(this.entries.length>1&&(this.entries.length>this.maxEntries||this.bytes>this.maxBytes)){this.bytes-=this.entries.shift().bytes;this.cursor--;}
  this.onChange();return true;
 }
 get canUndo(){return this.cursor>0;}
 get canRedo(){return this.cursor>=0&&this.cursor<this.entries.length-1;}
 undo(){if(!this.canUndo)return null;const label=this.entries[this.cursor].label;const state=this.entries[--this.cursor].state;this.onChange();return {state,label};}
 redo(){if(!this.canRedo)return null;const entry=this.entries[++this.cursor];this.onChange();return {state:entry.state,label:entry.label};}
}
