import type {FlowDocument,FlowEdge} from '@voyzu/simple-cdl-parser';
/** One visible connection per unordered entity pair, suppressing redundant composition backlinks. */
export function relationshipGroups(document:FlowDocument):FlowEdge[]{
 const groups=new Map<string,FlowEdge[]>();
 for(const edge of document.edges){
  const key=JSON.stringify([edge.source,edge.target].sort());
  const group=groups.get(key)??[];group.push(edge);groups.set(key,group);
 }
 return [...groups.values()].map(group=>{
  // Keep the parent-to-child direction when a composition and its backlink share a line.
  const representative=group.find(edge=>edge.type==='composition')??group[0];
  const mappings=(edge:FlowEdge,reverse=false)=>edge.data.fromFields.map((field,index)=>
   JSON.stringify(reverse?[edge.data.toFields[index],field]:[field,edge.data.toFields[index]])).sort().join('|');
  const hidden=new Set<string>();
  for(const composition of group.filter(edge=>edge.type==='composition')){
   const matching=group.filter(edge=>edge.type==='association' && edge.source===composition.target &&
    edge.target===composition.source && composition.data.fromFields.length>0 && mappings(composition)===mappings(edge,true));
   matching.forEach(edge=>hidden.add(edge.id));
  }
  const markdown=group.filter(edge=>!hidden.has(edge.id)).map(edge=>edge.data.markdown).join('\n\n---\n\n');
  return {...representative,data:{...representative.data,
   markdown,
   fkSql:[...new Set(group.map(edge=>edge.data.fkSql).filter(Boolean))].join('\n\n'),
  }};
 });
}

