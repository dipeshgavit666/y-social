# Expired post cleanup job

This is the `ysocial_function` Catalyst **Job** function. It removes MongoDB posts whose `createdAt` is at least 24 hours old. The feed also filters these posts by age, so they stop appearing at the 24-hour mark even if a scheduled run is delayed.

## Catalyst setup

1. Deploy the AppSail backend and client, then deploy this function with `catalyst deploy --only functions:ysocial_function`.
2. Set `MONGO_URI` as a secret environment variable for `ysocial_function`, using the same MongoDB database as AppSail. Do not put the credential in this repository.
3. In Catalyst Job Scheduling, create a Function job pool named `YSocialCleanupPool` with memory `256` MB.
4. Create an enabled predefined `CronExpression` cron named `ysocial_post_cleanup` with expression `*/5 * * * *` and timezone `Asia/Kolkata`. Set its job target to the deployed `ysocial_function`, its pool to `YSocialCleanupPool`, and its job name to `post_cleanup`.

The job is idempotent, and a five-minute schedule bounds physical deletion delay to five minutes after a post becomes invisible. The pool and cron are project resources created in Catalyst Job Scheduling; they cannot be provisioned by the local Catalyst CLI. Function memory must not exceed pool memory.
