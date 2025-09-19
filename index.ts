import { createCipheriv, createDecipheriv, createSign, createVerify, generateKeyPair, generateKeyPairSync, privateDecrypt, publicEncrypt, randomBytes } from "crypto"
import { readFileSync, readSync, writeFileSync } from "fs";

function encryptSymmetric(key: string|Buffer, plainText: string) {
  const iv = randomBytes(16);
  const cipher = createCipheriv('aes-256-gcm', key, iv);

  let cipherText = cipher.update(plainText, 'utf-8', 'hex')
  cipherText += cipher.final('hex')

  const tag = cipher.getAuthTag()
  return {
    iv: iv.toString('hex'),
    cipherText: cipherText,
    tag: tag.toString('hex')
  }
}

function decryptSymmetric(key: string|Buffer, iv: string, cipherText: string, tag: string) {
  const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(iv, 'hex'));
  decipher.setAuthTag(Buffer.from(tag, 'hex'))

  let decrypted = decipher.update(cipherText, 'hex', 'utf-8')
  decrypted += decipher.final('utf-8')
  
  return decrypted
}

// const key = randomBytes(32);
// const message = 'Sensitive data to import'

// const encrypted = encryptSymmetric(key, message)
// console.log("Encrypted: ", encrypted)


// const data = decryptSymmetric(key, encrypted.iv, encrypted.cipherText, encrypted.tag);
// console.log("data", data)

const {publicKey, privateKey} = generateKeyPairSync('rsa', {
  modulusLength: 4048,
  publicKeyEncoding: {
    type: 'spki',
    format: 'pem'
  },
  privateKeyEncoding: {
    type: 'pkcs8',
    format: 'pem',
  }
})
console.log("RSA key pair generated successfully!")

// const message = readFileSync('index.txt', 'utf8')
// const encrypted = publicEncrypt(publicKey, Buffer.from(message))
// writeFileSync("message.txt", encrypted);


// console.log("encrypted");

// const secrete = readFileSync("message.txt")
// const decrypted = privateDecrypt(privateKey, Buffer.from(secrete))


// console.log("decrypted", decrypted.toString('utf-8'));


function createSignature(privateKey: string, data: Buffer|string){
  const sign = createSign("rsa-sha256")
    .update(data)
 
  return sign.sign(privateKey, "hex")
}

function verifySignature(publicKey: string, data: Buffer|string, signature: string) {
  const verify = createVerify("rsa-sha256")
    .update(data)
    .end()
  return verify.verify(publicKey, signature, 'hex')
}

const signature = createSignature(privateKey, "Hide this information")
console.log("signature", signature)

const verification = verifySignature(publicKey, "Hide this information", signature)
console.log("verified", verification)