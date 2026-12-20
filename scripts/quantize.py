"""Rebuild the server-only int8 Model2Vec weights from the minishlab/potion-base-8M snapshot."""
import json, sys, numpy as np, pathlib, hashlib
src=pathlib.Path(sys.argv[1])
dst=pathlib.Path('semantic');dst.mkdir(exist_ok=True)
with open(src/'model.safetensors','rb') as f:
    data=json.loads(f.read(int.from_bytes(f.read(8),'little')))['embeddings']
    mat=np.frombuffer(f.read(),dtype='<f4').reshape(data['shape'])
vocab=json.load(open(src/'tokenizer.json'))['model']['vocab']
assert mat.shape==(len(vocab),256)
(dst/'words.json').write_text(json.dumps(sorted(vocab,key=vocab.get),separators=(',',':'),ensure_ascii=False))
scale=np.maximum(np.max(np.abs(mat),axis=1)/127,1e-10).astype('<f4')
q=np.rint(mat/scale[:,None]).astype('i1')
for i in range(0,len(q),1200):
    (dst/f'{i//1200:02d}.bin').write_bytes(q[i:i+1200].tobytes())
(dst/'scale.bin').write_bytes(scale.tobytes())
