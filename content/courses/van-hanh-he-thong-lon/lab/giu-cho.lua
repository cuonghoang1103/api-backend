-- KEYS[1] = available count, KEYS[2] = hold for this request
if redis.call('EXISTS', KEYS[2]) == 1 then return 2 end
local left = tonumber(redis.call('GET', KEYS[1]))
if not left or left < 1 then return 0 end
redis.call('DECR', KEYS[1])
redis.call('SET', KEYS[2], 'held')
return 1
