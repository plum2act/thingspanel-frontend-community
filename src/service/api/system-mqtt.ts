import { request } from '../request'

/** gmqtt broker 在线客户端(含设备标记,SYS_ADMIN 专属) */
export const getMqttClients = async () => {
  return await request.get<any>('/system/mqtt/clients')
}

/** gmqtt broker 全部订阅关系(SYS_ADMIN 专属) */
export const getMqttSubscriptions = async () => {
  return await request.get<any>('/system/mqtt/subscriptions')
}

/** MQTT 会话历史(最近 N 次连接,含断开原因;client_id 省略时返回全局最近记录) */
export const getMqttSessionHistory = async (clientId: string, limit = 5) => {
  return await request.get<any>('/system/mqtt/sessions/history', {
    params: clientId ? { client_id: clientId, limit } : { limit }
  })
}
