const hooks = require('hooks');

/**
 * We can use these hooks to setup data in db or
 * do any pre-req steps before actual dredd starts.
 */

hooks.beforeAll((transactions, done) => {
  done();
});

hooks.afterAll((transactions, done) => {
  done();
});

hooks.beforeEach((transaction, done) => {
  transaction.request.headers['WM_SEC.AUTH_TOKEN'] =
    'MDkyMDQyMDE4NuCkvtn8FeArnYYtaFfwVJTCyjwShH0TBZ+krFt6CKPRS2mpDmlMK2MrwnK6TFwfDF6ZTA3RZRrFOVLnqLZ9DyOzzK1e1UOifszbpPZsqGP9VQzybt9ELr6UJSg/E1miW4fwFFCFWmd2O6l6A+BJQ9vlASlEIcUxbhb4Y4zAhU43jbEQms7PtYa838BRlJdqhYlLdiv9KlauhIegBhM0WraxeWvuAFevwSZeUwsCRLOO/NtgXTFZ8l4Bu4TBEAxQ1i6BdOeOPVoI02weaE8MS0i69JPfQmss+FKFQiufzxU5YEaBpb/oNryDP9ktbMiwf4rE08SD9k1qq9PlMFItDJwYlbyLmhFnueKrgXwYeKxNDuTnY6+/d7E3vq8Ynfdx';
  done();
});

hooks.afterEach((transaction, done) => {
  done();
});

/**
 * setup before specific api eg.. /gists/{id} is service,
 * this hook will run before this service is invoked by dredd
 */

/*
hooks.before('/gists/{id} > GET > 200 > application/json', (transaction, done) => {
    done(err);
});
*/

/***
 * An example for above hooks.
 *
 *
 */
/**
 
const {MongoClient} = require('mongodb');
 
 
let client;
let db;
 
 
// Fixtures
const gist = {
  '_id': '42',
  'created_at': new Date().toISOString(),
  'description': 'Gist description...',
  'content': 'String content...',
}
 
const star = {
  'gist_id': '42',
  'starred': true,
}
 
 
 
 
// Setup database connection before Dredd starts testing
hooks.beforeAll((transactions, done) => {
  const mongoURI = process.env.MONGO_URI || 'mongodb://localhost';
  MongoClient.connect(mongoURI, { useNewUrlParser: true }, function (err, c) {
    if (!err) {
      client = c;
      db = c.db('dredd-example');
    }
    done(err);
  });
});
 
// Close database connection after Dredd finishes testing
hooks.afterAll((transactions, done) => {
  client.close();
  done();
});
 
 
 
// Before each test let's fix the media type - unfortunately current support
// of OpenAPI2 in Dredd works only for application/json as of now
hooks.beforeEach((transaction, done) => {
  let contentType;
 
  if (transaction.expected.statusCode == '204') {
    transaction.request.headers['Accept'] = 'text/plain';
    delete transaction.expected.headers['Content-Type'];
  } else {
    transaction.request.headers['Accept'] = 'application/hal+json';
    transaction.expected.headers['Content-Type'] = 'application/hal+json';
  }
  done();
});
 
// After each test clear contents of the database (we want isolated tests)
hooks.afterEach((transaction, done) => {
  db.collection('gists').deleteMany({}, (err) => {
    if (err) { return done(err) }
 
    db.collection('stars').deleteMany({}, (err) => {
      done(err);
    });
  });
});
 
 
// To test work with Gists and Stars in isolation, we need to add some prior
// to certain HTTP transactions Dredd is about to make
hooks.before('/gists/{id} > GET > 200 > application/json', (transaction, done) => {
  db.collection('gists').insertOne(gist, (err) => {
    done(err);
  });
});
 
hooks.before('/gists/{id} > PATCH > 200 > application/json', (transaction, done) => {
  db.collection('gists').insertOne(gist, (err) => {
    done(err);
  });
});
 
hooks.before('/gists > GET > 200 > application/json', (transaction, done) => {
  db.collection('gists').insertOne(gist, (err) => {
    done(err);
  });
});
 
hooks.before('/gists/{id}/star > GET > 200 > application/json', (transaction, done) => {
  db.collection('stars').insertOne(star, (err) => {
    done(err);
  });
});
 */
