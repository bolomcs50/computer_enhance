#include <node_api.h>
#include <time.h>

napi_value GetOSTimerFreq(napi_env env, napi_callback_info info) {
    timespec res;
	clock_getres(CLOCK_REALTIME, &res);
	uint64_t freq = res.tv_nsec * 1000000;

    napi_value result;
    napi_status status = napi_create_bigint_uint64(env, freq, &result);

    if (status != napi_ok) {
        napi_throw_error(env, nullptr, "Cannot create result");
        return nullptr;
    }

    return result;
}

napi_value Answer(napi_env env, napi_callback_info info) {
    napi_value result;
    napi_status status = napi_create_int32(env, 42, &result);

    if (status != napi_ok) {
        napi_throw_error(env, nullptr, "Cannot create result");
        return nullptr;
    }

    return result;
}

napi_value Init(napi_env env, napi_value exports) {
    napi_property_descriptor property = {
        "answer", nullptr, Answer, nullptr, nullptr, nullptr,
        napi_default, nullptr
    };

    if (napi_define_properties(env, exports, 1, &property) != napi_ok) {
        napi_throw_error(env, nullptr, "Cannot export answer");
        return nullptr;
    }

    return exports;
}

NAPI_MODULE(NODE_GYP_MODULE_NAME, Init)