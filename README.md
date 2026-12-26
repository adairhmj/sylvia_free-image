# telegraph-Image

> 旧版在[static](https://github.com/x-dr/telegraph-Image/tree/static)分支


### Demo

[https://img.131213.xyz](https://img.131213.xyz)

### 测试
[https://telegraph-image-e49.pages.dev/](https://telegraph-image-e49.pages.dev/)

```
测试管理员账号：admin
测试管理员密码：admin

测试普通用户：user
测试普通用户：user

```




### 优点

1. 无限图片储存数量，你可以上传不限数量的图片

2. 无需购买服务器，托管于Cloudflare的网络上，当使用量不超过Cloudflare的免费额度时，完全免费

3. 无需购买域名，可以使用Cloudflare Pages提供的*.pages.dev的免费二级域名，同时也支持绑定自定义域名

4. 支持图片审查API，可根据需要开启，开启后不良图片将自动屏蔽，不再加载

5. 支持后台图片管理，日志管理，查看访问前20的Referer、IP、img,可以对上传的图片进行在线预览，添加白名单，黑名单等操作



### 利用Cloudflare pages部署



1. 点击[Use this template](https://github.com/x-dr/telegraph-Image/generate)按钮创建一个新的代码库。

2. 登录到[Cloudflare](https://dash.cloudflare.com/)控制台.
3. 在帐户主页中，选择`pages`> ` Create a project` > `Connect to Git`

4. 选择你创建的项目存储库，在`Set up builds and deployments`部分中，`Framework preset(框架)`选`Next.js`即可。

<img src="./docs/img/nextjsimages1.png"   height="50%" width="50%"/>

5. 点击`Save and Deploy`部署 。

6. [设置环境变量&开启图片管理功能](./docs/manage.md)

7. 设置兼容性标志，前往后台依次点击`设置`->`函数`->`兼容性标志`->`配置生产兼容性标志` 填写 `nodejs_compat`

<img src="./docs/img/image2.png"   height="50%" width="50%"/>

8. 前往后台点击`部署` 找到最新的一次部署点`重试部署`。

<img src="./docs/img/image3.png"   height="50%" width="50%"/>




> 环境变量

| 变量名称      | 值 | type |
| ----------- | ----------- | ----------- |
|PROXYALLIMG  | 反向代理所有图片（默认为false）| boolean |
|BASIC_USER   | 后台管理页面登录用户名称| string |
|BASIC_PASS   | 后台管理页面登录用户密码| string |
|ENABLE_AUTH_API   | 是否开启访客验证 （默认为false）| boolean |
|REGULAR_USER | 普通用户 （访客验证）| string |
|REGULAR_PASS   | 普通用户密码| string |
|ModerateContentApiKey   | 审查图像内容的API key| string |
|RATINGAPI     | [自建的鉴黄api](https://github.com/x-dr/nsfwjs-api) | string |
|CUSTOM_DOMAIN | https://your-custom-domain.com (自定义加速域名) | string |
|TG_BOT_TOKEN  | 123468:AAxxxGKrn5 (从 [@BotFather](https://t.me/BotFather)) |string |
|TG_CHAT_ID   | -1234567 (频道的ID,TG Bot要是该频道或群组的管理员) |string |
|SECRET   | NextAuth 会话签名密钥；请配置为随机、私密的值 |string |

后台入口为 `/admin`（登录页 `/login`），账号密码由 Cloudflare 环境变量 `BASIC_USER` 和 `BASIC_PASS` 设置，项目没有默认管理员账号。R2 绑定（`IMGRS`）后会优先显示为上传接口；未配置的 R2/TG_Channel 会自动隐藏。由于 58img 当前上传失败，首页不再默认列出它。接口在当前页面上传失败后也会暂时隐藏，刷新页面会重新检测。R2 适合长期存储，免费额度以 Cloudflare 当前套餐为准。

使用 R2 上传时，静态 PNG 会在浏览器端通过 Oxipng 尝试无损优化；只有优化后文件更小时才上传优化版，优化失败或文件变大时会保留原图。其他格式和上传接口不做压缩。

> TG_BOT_TOKEN

<a href="https://img.131213.xyz/api/file/02735b83dbdcf5fe31a45.png" target="_blank"><img src="https://img.131213.xyz/api/file/02735b83dbdcf5fe31a45.png" height="50%" width="50%"></a>

> 获取ID机器人 [@VersaToolsBot](https://t.me/VersaToolsBot)

> `TG_CHAT_ID`为目标对话的唯一标`ID`或目标频道的用户名（eg: @channelusername），当目标对话为个人或私有频道是只能是`ID`,当为公开频道或群组是可以为目标频道的用户名（eg: `@channelusername`）




### Star History

[![Star History Chart](https://api.star-history.com/svg?repos=x-dr/telegraph-Image&type=Date)](https://star-history.com/#x-dr/telegraph-Image&Date)







[![Powered by DartNode](https://dartnode.com/branding/DN-Open-Source-sm.png)](https://dartnode.com "Powered by DartNode - Free VPS for Open Source")

