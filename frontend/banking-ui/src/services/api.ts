import axios from 'axios'

const gateway = axios.create({ baseURL: 'http://localhost:8081', timeout: 3000 })
const core = axios.create({ baseURL: 'http://localhost:8082', timeout: 3000 })

export const gatewayClient = gateway
export const coreClient = core
