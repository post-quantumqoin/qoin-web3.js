# qoin-web3 browser wallet example

这是一个基于 Vite 和 TypeScript 的浏览器测试项目。它使用
`@post-quantumqoin/crypto-wasm` 实现 `PqcCryptoProvider`，并演示：

- 在浏览器创建 Falcon512 + Dilithium3 多算法助记词钱包；
- 生成与 `core-types` 兼容的 Delegated PQC 签名结构；
- 分别执行消息签名和手动导入验签；
- 本地验证正常消息和篡改消息；
- 连接 Qoin JSON-RPC，补全、签名并通过 `eth_sendRawTransaction` 广播交易。

## 启动

先构建同级的两个本地依赖：

```powershell
cd ..\..\..\crypto-wasm
npm.cmd run build

cd ..\qoin-web3.js
npm.cmd run build-all
```

然后启动示例：

```powershell
cd examples\browser-wallet
npm.cmd install
npm.cmd run dev
```

打开 `http://127.0.0.1:5173`。

生产部署必须使用 HTTPS。`localhost`/`127.0.0.1` 可作为开发阶段的安全上下文，
从而提供 `crypto.getRandomValues`。

## 测试步骤

1. 确认状态显示 `已加载：crypto-wasm`。
2. 设置网络 ID、助记词数量和派生路径，点击“创建钱包”。
3. 在“签名消息”中输入消息并点击“签名消息”。页面只生成签名，不自动验签。
4. 查看或点击“复制签名 JSON”，也可以手动复制签名文本。
5. 在“导入签名并验证消息”中填写原始消息并粘贴签名 JSON，然后点击“验证消息签名”。
6. 也可以点击“导入刚生成的消息和签名”快速填充两个输入框，随后手动点击验签。
7. 点击“生成篡改消息”会导入原签名，但在消息末尾增加 `[tampered]`；再次手动验签时应显示未通过。
8. 启动 Qoin RPC，填写 RPC URL、接收地址和数量，点击“签名并广播交易”。

## RPC 要求

- RPC 的 `chainId` 必须与创建钱包时填写的网络 ID 一致；
- RPC 服务必须允许当前页面来源的 CORS 请求；
- 钱包地址必须有足够余额支付转账和 Gas；
- 当前 PQC 交易仅支持 EIP-1559 type 2、空 access list；
- RPC 未启动时，创建钱包和本地签名验签仍可独立使用。

## 安全说明

此示例仅用于开发和协议联调。助记词会暂时显示在页面中，WASM 密钥也位于浏览器进程内存，
不要使用真实资产助记词或生产资金。页面关闭时会销毁钱包引用及 provider 内保存的密钥材料。
