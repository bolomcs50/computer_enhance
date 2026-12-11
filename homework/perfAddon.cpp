#include <node_api.h>
#include <x86intrin.h>
#include <sys/time.h>
#include <time.h>

typedef uint64_t u64;

// Linux OS/CPU reads from Listing 70
static u64 _GetOSTimerFreq(){
  timespec res;
  clock_getres(CLOCK_REALTIME, &res);
  return res.tv_nsec * 1000000;
}

static u64 _ReadOSTimer(void)
{
	struct timeval Value;
	gettimeofday(&Value, 0);
	
	u64 Result = _GetOSTimerFreq()*(u64)Value.tv_sec + (u64)Value.tv_usec;
	return Result;
}

inline u64 _ReadCPUTimer(void)
{
	// NOTE(casey): If you were on ARM, you would need to replace __rdtsc
	// with one of their performance counter read instructions, depending
	// on which ones are available on your platform.
	
	return __rdtsc();
}

napi_value GetOSTimerFreq(napi_env env, napi_callback_info info) {
  napi_value result;
  if (napi_create_bigint_uint64(env, _GetOSTimerFreq(), &result) != napi_ok) {
    napi_throw_error(env, nullptr, "Cannot create result");
    return nullptr;
  }
  return result;
}

napi_value ReadOSTimer(napi_env env, napi_callback_info info) {
  napi_value result;
  if (napi_create_bigint_uint64(env, _ReadOSTimer(), &result) != napi_ok) {
    napi_throw_error(env, nullptr, "Cannot create result");
    return nullptr;
  }
  return result;
}

napi_value ReadCPUTimer(napi_env env, napi_callback_info info) {
  napi_value result;
  if (napi_create_bigint_uint64(env, _ReadCPUTimer(), &result) != napi_ok) {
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
  napi_property_descriptor properties[] = {
      {"answer", nullptr, Answer, nullptr, nullptr, nullptr, napi_default,
       nullptr},
      {"getOSTimerFreq", nullptr, GetOSTimerFreq, nullptr, nullptr, nullptr,
       napi_default, nullptr},
      {"readOSTimer", nullptr, ReadOSTimer, nullptr, nullptr, nullptr,
       napi_default, nullptr},
      {"readCPUTimer", nullptr, ReadCPUTimer, nullptr, nullptr, nullptr,
       napi_default, nullptr}};

  size_t count = sizeof(properties) / sizeof(properties[0]);

  if (napi_define_properties(env, exports, count, properties) != napi_ok) {
    napi_throw_error(env, nullptr, "Cannot export functions");
    return nullptr;
  }

  return exports;
}

NAPI_MODULE(NODE_GYP_MODULE_NAME, Init)