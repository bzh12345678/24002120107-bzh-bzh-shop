/*
 * 姓名：bzh | 学号：24002120107 | 时间：2026-12-15 | 大模型：Trae
 * AI 智能客服控制器：调用大模型（配置 key 时真实调用，否则内置智能回复）
 */
const { yuanSuccess, yuanFail } = require('../utils/response');

// 内置智能回复（未配置大模型 key 时使用，覆盖电商常见问题）
function yuanSmartReply(msg) {
  const s = (msg || '').toLowerCase();
  const rules = [
    { k: ['物流', '快递', '发货', '送到', '运输'], a: '亲，我们下单后 24 小时内发货，普通快递 3-5 天送达，偏远地区可能稍慢。您可以在「个人中心-我的订单」查看实时物流哦~' },
    { k: ['退款', '退货', '退换', '换货'], a: '亲，商品支持 7 天无理由退换货。请在订单详情页申请售后，我们审核通过后会发送退货地址，收到退回商品后 1-3 个工作日内原路退款~' },
    { k: ['支付', '付款', '怎么付', '结账'], a: '亲，结算页支持微信、支付宝、银行卡等多种支付方式。如遇支付失败，请检查网络或更换支付方式重试~' },
    { k: ['优惠', '券', '满减', '折扣', '便宜'], a: '亲，首页可领取新人优惠券，部分商品参与满减活动。结算时系统会自动计算最优优惠，价格以订单实付为准哦~' },
    { k: ['质量', '正品', '真假', '假货'], a: '亲，优选商城全场商品均为正品行货，提供正规发票，支持全国联保，请放心购买~' },
    { k: ['发票', '开票'], a: '亲，下单时可勾选开具发票，支持电子发票和增值税专用发票，电子发票会在订单完成后发送至您的邮箱~' },
    { k: ['客服', '人工', '联系'], a: '亲，已为您转接人工客服，请稍候~您也可以拨打客服热线 400-000-0000（9:00-22:00）。' },
    { k: ['你好', '您好', 'hi', 'hello', '在吗'], a: '您好呀！我是优选商城 AI 智能客服小优，很高兴为您服务~请问有什么可以帮您？' },
    { k: ['谢谢', '感谢', '多谢'], a: '不客气呢，能帮到您是我的荣幸！祝您购物愉快~' }
  ];
  for (const r of rules) {
    if (r.k.some(kw => s.includes(kw))) return r.a;
  }
  return '感谢您的咨询！您的问题已记录，我会尽力为您解答。您也可以描述得更具体一些，例如「物流」「退换货」「优惠券」等，我将为您提供更精准的帮助~';
}

async function yuanChat(req, res) {
  const { message } = req.body;
  if (!message) return yuanFail(res, '请输入消息内容');
  const apiKey = process.env.AI_API_KEY;
  const baseUrl = process.env.AI_BASE_URL;
  try {
    if (apiKey && baseUrl) {
      // 真实调用大模型（OpenAI 兼容接口）
      const resp = await fetch(baseUrl.replace(/\/$/, '') + '/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
        body: JSON.stringify({
          model: 'qwen-plus',
          messages: [
            { role: 'system', content: '你是优选商城的智能客服小优，专业、热情地回答用户关于商品、订单、物流、售后的问题。' },
            { role: 'user', content: message }
          ],
          max_tokens: 500
        })
      });
      const data = await resp.json();
      if (data.choices && data.choices[0]) {
        return yuanSuccess(res, { reply: data.choices[0].message.content, mode: 'llm' });
      }
    }
    // 未配置 key 或调用失败：使用内置智能回复
    yuanSuccess(res, { reply: yuanSmartReply(message), mode: 'smart' });
  } catch (e) {
    console.error(e);
    yuanSuccess(res, { reply: yuanSmartReply(message), mode: 'smart' });
  }
}

module.exports = { yuanChat };
