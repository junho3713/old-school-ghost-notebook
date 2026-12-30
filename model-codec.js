'use strict';
// The WebGL reader expects 3 x int16 positions, 3 x uint16 indices plus
// material, and 4 x int8 shading. Keep the last material byte verbatim.
// Reversible deltas in separate byte planes expose repeated values to gzip.
function reorderBlock(data,stride,decode){
  if(stride===1)return data;
  const count=data.length/stride,out=new Uint8Array(data.length);
  if(!Number.isInteger(count))throw Error('Invalid model block');
  const step=stride===4?1:2;
  for(let k=0;k<stride;k+=step){
    let prev=0;
    for(let row=0;row<count;row++){
      const i=row*stride+k,j=k*count+row;
      if(k===6){
        if(decode)out[i]=data[j];else out[j]=data[i];
      }else if(decode){
        prev=(prev+data[j]+(step===2?data[j+count]<<8:0))&65535;
        out[i]=prev;
        if(step===2)out[i+1]=prev>>8;
      }else{
        const value=data[i]+(step===2?data[i+1]<<8:0),delta=value-prev;
        out[j]=delta;
        if(step===2)out[j+count]=delta>>8;
        prev=value;
      }
    }
  }
  return out;
}

function schoolBlocks(props,convert){
  for(const name of ['faceRGB','knitRGB','faceUV','hairUV']){
    props[name]=convert(props[name],name==='faceUV'?6:name==='hairUV'?7:1,null);
  }
  for(const name of Object.keys(props.models).sort()){
    props.models[name]=props.models[name].map((block,i)=>convert(block,[6,7,1][i],name));
    for(const layer of [props.figureAttributes,props.propAttributes]){
      if(Object.hasOwn(layer,name))layer[name]=convert(layer[name],4,name);
    }
    if(name==='rescuer' && props.investigatorUV!=null){
      props.investigatorUV=convert(props.investigatorUV,6,name);
      props.investigatorJPEG=convert(props.investigatorJPEG,1,name);
    }
  }
  return props;
}

function restoreSchool(props,buffers){
  return schoolBlocks(props,([slot,start,length],stride)=>{
    const bytes=new Uint8Array(buffers[slot],start,length);
    const result=reorderBlock(bytes,stride,true);
    return new DataView(result.buffer,result.byteOffset,result.byteLength);
  });
}
if(typeof module!=='undefined' && module.exports)module.exports={schoolBlocks,reorderBlock,restoreSchool};
