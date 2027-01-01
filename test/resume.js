// Run with node test/resume.js. No App Engine or browser required.
var assert = require('assert');
var fs = require('fs');
var vm = require('vm');
var now = 100000;
var saved;
var scope = {};
function timeout() {}
timeout.cancel = function() {};

var context = {
  angular: {module: function() {
    return {controller: function(name, init) { init(scope, timeout, {}); }};
  }},
  _: require('../appengine/js/underscore-min.js'),
  Date: function() { this.getTime = function() { return now; }; },
  gapi: {client: {tasktimer: {tasks: {createOrUpdateTask: function(task) {
    saved = task;
    return {execute: function() {}};
  }}}}}
};
vm.runInNewContext(fs.readFileSync(__dirname + '/../appengine/js/script.js', 'utf8'), context);

scope.tasks = [{task_id: '1', actual: 90, estimate: 180, name: 'demo'}];
scope.switch_to(1);
scope.toggleTimer();
now += 500;
scope.onTimeout();
assert.strictEqual(scope.actual_mins, 1);
assert.strictEqual(scope.actual_secs, 30);
scope.toggleTimer();
scope.submit(false);
assert.strictEqual(saved.actual, 90.5);
