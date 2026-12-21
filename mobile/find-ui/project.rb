# Generate an isolated UI test runner for the installed fixture app.
require 'xcodeproj'
project = Xcodeproj::Project.new('FindChecks.xcodeproj')
target = project.new_target(:ui_test_bundle, 'FindChecks', :ios, '17.0')
target.add_file_references([project.main_group.new_file('FindTests.swift')])
target.build_configurations.each do |config|
  config.build_settings.merge!(
    'SWIFT_VERSION' => '5.0',
    'GENERATE_INFOPLIST_FILE' => 'YES',
    'PRODUCT_BUNDLE_IDENTIFIER' => 'com.smevcs.voltpilot.findchecks',
    'TARGETED_DEVICE_FAMILY' => '1'
  )
end
project.save
scheme = Xcodeproj::XCScheme.new
scheme.add_build_target(target)
scheme.add_test_target(target)
scheme.save_as(project.path, 'FindChecks')
