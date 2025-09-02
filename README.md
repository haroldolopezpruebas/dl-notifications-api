[//]: # "Replace these links to point your repo"
[repo]: https://gecgithub01.walmart.com/camts/dl-notifications-api.git

## Notifications API

## Build Status
| main  | stage | develop  |
|:---:|:---:|:---:|
| [![Build Status](https://ci.wcnp2.walmart.com/buildStatus/icon?job=camts%2Fdl-notifications-api%2Fmain)](https://ci.wcnp2.walmart.com/job/camts/job/dl-notifications-api/job/main/) | [![Build Status](https://ci.wcnp2.walmart.com/buildStatus/icon?job=camts%2Fdl-notifications-api%2Fstage)](https://ci.wcnp2.walmart.com/job/camts/job/dl-notifications-api/job/stage/) | [![Build Status](https://ci.wcnp2.walmart.com/buildStatus/icon?job=camts%2Fdl-notifications-api%2Fdevelop)](https://ci.wcnp2.walmart.com/job/camts/job/dl-notifications-api/job/develop/) |

## Sonarqube status
[![Quality Gate Status](https://sonar.looper.prod.walmartlabs.com/api/project_badges/measure?project=dl-notifications-api&metric=alert_status)](https://sonar.looper.prod.walmartlabs.com/dashboard?id=dl-notifications-api)
[![Reliability Rating](https://sonar.looper.prod.walmartlabs.com/api/project_badges/measure?project=dl-notifications-api&metric=reliability_rating)](https://sonar.looper.prod.walmartlabs.com/dashboard?id=dl-notifications-api)
[![Security Rating](https://sonar.looper.prod.walmartlabs.com/api/project_badges/measure?project=dl-notifications-api&metric=security_rating)](https://sonar.looper.prod.walmartlabs.com/dashboard?id=dl-notifications-api)
[![Technical Debt](https://sonar.looper.prod.walmartlabs.com/api/project_badges/measure?project=dl-notifications-api&metric=sqale_index)](https://sonar.looper.prod.walmartlabs.com/dashboard?id=dl-notifications-api)
[![Vulnerabilities](https://sonar.looper.prod.walmartlabs.com/api/project_badges/measure?project=dl-notifications-api&metric=vulnerabilities)](https://sonar.looper.prod.walmartlabs.com/dashboard?id=dl-notifications-api)
[![Bugs](https://sonar.looper.prod.walmartlabs.com/api/project_badges/measure?project=dl-notifications-api&metric=bugs)](https://sonar.looper.prod.walmartlabs.com/dashboard?id=dl-notifications-api)
[![Code Smells](https://sonar.looper.prod.walmartlabs.com/api/project_badges/measure?project=dl-notifications-api&metric=code_smells)](https://sonar.looper.prod.walmartlabs.com/dashboard?id=dl-notifications-api)
[![Coverage](https://sonar.looper.prod.walmartlabs.com/api/project_badges/measure?project=dl-notifications-api&metric=coverage)](https://sonar.looper.prod.walmartlabs.com/dashboard?id=dl-notifications-api) [![Lines of Code](https://sonar.looper.prod.walmartlabs.com/api/project_badges/measure?project=dl-notifications-api&metric=ncloc)](https://sonar.looper.prod.walmartlabs.com/dashboard?id=dl-notifications-api)

## Description

This API enables to register an application and link it with an API key that can be used later to create notification templates.

## Owner Ship

    Domain: CAM
    Team Roster:1777 
    SSP: SSP00003159
    APM: APM0005423
    
## Documentation

- [Confluence documentation](https://confluence.walmart.com/display/CAMARCH/Balance+Inquiry+TDD)
- [Architecture diagram](https://confluence.walmart.com/pages/viewpage.action?pageId=796195902)
- [Version](https://confluence.walmart.com/display/CAMINPRO/dl-notifications-api)
- [Project documentation](/docs.md)

## Releases

Actual Version 1.0.1

```
      Date            Team            version
      2023/06/08      Architecture    1.0.1
```


## Project Structure

## WCNP

- Namespace: camnotifications
- Splunk Server: [Prod WCNP](https://wcnp-logsearch01.prod.us.walmart.net/)
- Splunk Index: wcnp_camnotifications

## Service Registry
Application Key: DL-NOTIFICATIONS

Environments:stage,dev,Pro

Link service registry: https://reg.soa.walmart.com/appsearch/dl-notification

### Authentication
We are using IAM 

All the requests can and should be authenticated by this method: https://confluence.walmart.com/display/CAMINPRO/Authentication

### Vault and Secret

Los siguientes secretos se encuentran configurados en Akeyless, dentro de la carpeta cambinqapi y separados por ambiente.

|Name|
|---|
|cosmosdb_key|
|consumer_id|
|api_key|
|mem_cache|
|azure_user|
|azure_password|
|iam_cert|

### Snyk
Link: https://appsec.walmart.com/tools/snyk

## Built With

- [NodeJS](https://nodejs.org/) - The platform
- [Express](https://expressjs.com/) - The web framework used
- [Swagger](https://swagger.io/) - For API definition
- [Sequelize](https://sequelize.org/) - Promise based ORM


## Versioning

We use [SemVer](http://semver.org/) for versioning. For the versions available, see the [tags on this repository][tags].

## Authors
|Name|Email|
|---|---|
|Alejandro Piedra|Alejandro.piedra0@walmart.com|
|Marvin Calderon|marvin.calderon@walmart.com|
|Fernando Vega|fernando.vega@walmart.com|

See also the list of contributors who participated in this project.

