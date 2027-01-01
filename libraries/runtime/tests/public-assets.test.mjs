import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import {
  mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, readFileSync, symlinkSync, unlinkSync,
} from 'node:fs';
import { packageAssetDirectory, replacePublicAssets } from '../src/lifecycle/public-assets.ts';

function fixture() {
  const root = mkdtempSync(path.join(os.tmpdir(), 'voyzu-assets-'));
  const appRoot = path.join(root, 'applications', 'catalog');
  mkdirSync(path.join(appRoot, 'public-assets', 'images'), { recursive: true });
  return {
    root, appRoot, app: { name: '@example/catalog', directory: appRoot },
    source: path.join(appRoot, 'public-assets'),
    destination: path.join(root, 'host', 'public', '@example', 'catalog'),
  };
}

test('installs all public files in a package-scoped directory and replaces stale files on reinstall', () => {
  const f = fixture();
  try {
    const image = path.join(f.source,'images','logo.svg');
    writeFileSync(image, '<svg>old</svg>');
    const other = path.join(f.root,'host','public','@example','other','keep.txt');
    mkdirSync(path.dirname(other),{recursive:true});
    writeFileSync(other, 'unrelated');
    replacePublicAssets(f.root, f.app, { publicAssets: './public-assets' });
    assert.equal(readFileSync(path.join(f.destination,'images','logo.svg'),'utf8'), '<svg>old</svg>');
    unlinkSync(image);
    writeFileSync(path.join(f.source,'new.txt'), 'fresh');
    replacePublicAssets(f.root, f.app, { publicAssets: './public-assets' });
    assert.equal(existsSync(path.join(f.destination,'images','logo.svg')), false);
    assert.equal(readFileSync(path.join(f.destination,'new.txt'),'utf8'), 'fresh');
    assert.equal(readFileSync(other,'utf8'), 'unrelated');
  } finally {
    rmSync(f.root,{recursive:true,force:true});
  }
});

test('no declaration on reinstall or uninstall deletes only that package namespace', () => {
  const f = fixture();
  try {
    writeFileSync(path.join(f.source,'old.txt'),'old');
    replacePublicAssets(f.root,f.app,{publicAssets:'./public-assets'});
    const other=path.join(f.root,'host','public','voyzu','logo.svg');
    mkdirSync(path.dirname(other),{recursive:true});
    writeFileSync(other,'host');
    replacePublicAssets(f.root,f.app,{});
    assert.equal(existsSync(f.destination),false);
    assert.equal(readFileSync(other,'utf8'),'host');
  } finally {
    rmSync(f.root,{recursive:true,force:true});
  }
});

test('rejects traversal, absolute source and unsafe package namespaces', () => {
  const f=fixture();
  try {
    for(const name of ['../escape','@example/../escape','/absolute','.', '..']) {
      assert.throws(()=>packageAssetDirectory(f.root,name));
    }
    assert.throws(()=>replacePublicAssets(f.root,f.app,{publicAssets:'../other'}));
    assert.throws(()=>replacePublicAssets(f.root,f.app,{publicAssets:'/tmp'}));
  } finally {
    rmSync(f.root,{recursive:true,force:true});
  }
});

test('invalid declared folder is rejected before deleting prior installed assets', () => {
  const f=fixture();
  try {
    writeFileSync(path.join(f.source,'old.txt'),'old');
    replacePublicAssets(f.root,f.app,{publicAssets:'./public-assets'});
    assert.throws(()=>replacePublicAssets(f.root,f.app,{publicAssets:'./missing-assets'}));
    assert.equal(readFileSync(path.join(f.destination,'old.txt'),'utf8'),'old');
  } finally {
    rmSync(f.root,{recursive:true,force:true});
  }
});

test('rejects public asset symlinks and preserves other namespaces', () => {
  const f=fixture();
  try {
    writeFileSync(path.join(f.source,'old.txt'),'old');
    const other=path.join(f.root,'host','public','@example','other','keep.txt');
    mkdirSync(path.dirname(other),{recursive:true});
    writeFileSync(other,'other');
    symlinkSync(other,path.join(f.source,'outside-link'));
    assert.throws(()=>replacePublicAssets(f.root,f.app,{publicAssets:'./public-assets'}), /Symlink/);
    assert.equal(readFileSync(other,'utf8'),'other');
  } finally {
    rmSync(f.root,{recursive:true,force:true});
  }
});
