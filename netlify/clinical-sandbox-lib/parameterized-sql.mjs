// Keep query values as bound parameters; this adapter is part of QA only.
export function bindSql(strings, values){
 if (!Array.isArray(strings)||strings.length!==values.length+1) throw new TypeError('Expected a tagged SQL template');
 return {text:strings.map((chunk,index)=>index===0?chunk:'$'+index+chunk).join(''),values};
}
